import Database from 'better-sqlite3';
import path from 'path';
import { LLMModel } from '@/types';
import { getBlend } from './models';

const DB_PATH = path.join(process.cwd(), 'data', 'prices.db');

// 싱글톤 DB 인스턴스
let _db: Database.Database | null = null;

function getDb(): Database.Database {
  if (!_db) {
    const fs = require('fs');
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    _db = new Database(DB_PATH);
    _db.pragma('journal_mode = WAL');
    _db.exec(`
      CREATE TABLE IF NOT EXISTS slot_cache (
        slot TEXT PRIMARY KEY,
        models_json TEXT NOT NULL,
        source TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS daily_prices (
        date TEXT NOT NULL,
        model_id TEXT NOT NULL,
        input_usd REAL NOT NULL,
        output_usd REAL NOT NULL,
        blend REAL NOT NULL,
        PRIMARY KEY (date, model_id)
      );
      CREATE TABLE IF NOT EXISTS cloud_prices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        model_id TEXT NOT NULL,
        model_name TEXT NOT NULL,
        provider TEXT NOT NULL,
        cloud_badge TEXT NOT NULL,
        tier TEXT NOT NULL DEFAULT 'Standard',
        input_usd REAL NOT NULL,
        output_usd REAL NOT NULL,
        region TEXT,
        source_url TEXT,
        scraped_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);
  }
  return _db;
}

/** 현재 시각의 10분 슬롯 키 (예: "2026-03-18T14:20") */
export function getCurrentSlot(): string {
  const now = new Date();
  const m = Math.floor(now.getMinutes() / 10) * 10;
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), m);
  return d.toISOString().slice(0, 16); // "YYYY-MM-DDTHH:MM"
}

/** 슬롯 캐시 조회 */
export function getSlotCache(slot: string): { models: LLMModel[]; source: string; createdAt: string } | null {
  const db = getDb();
  const row = db.prepare('SELECT models_json, source, created_at FROM slot_cache WHERE slot = ?').get(slot) as any;
  if (!row) return null;
  return {
    models: JSON.parse(row.models_json),
    source: row.source,
    createdAt: row.created_at,
  };
}

/** 슬롯 캐시 저장 */
export function setSlotCache(slot: string, models: LLMModel[], source: string): void {
  const db = getDb();
  db.prepare(
    'INSERT OR REPLACE INTO slot_cache (slot, models_json, source, created_at) VALUES (?, ?, ?, ?)'
  ).run(slot, JSON.stringify(models), source, new Date().toISOString());

  // 오래된 슬롯 정리 (7일 이상)
  const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16);
  db.prepare('DELETE FROM slot_cache WHERE slot < ?').run(cutoff);
}

/** 일별 가격 저장 (하루 1회, 첫 슬롯에서 자동 저장) */
export function saveDailyPrices(models: LLMModel[]): void {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);

  // 오늘 이미 있는지 확인
  const existing = db.prepare('SELECT 1 FROM daily_prices WHERE date = ? LIMIT 1').get(today);
  if (existing) return;

  const insert = db.prepare(
    'INSERT OR REPLACE INTO daily_prices (date, model_id, input_usd, output_usd, blend) VALUES (?, ?, ?, ?, ?)'
  );
  const tx = db.transaction((models: LLMModel[]) => {
    for (const m of models) {
      insert.run(today, m.id, m.inputUSD, m.outputUSD, getBlend(m));
    }
  });
  tx(models);
}

/** 일별 가격 히스토리 조회 */
export function getDailyHistory(days: number = 365): { date: string; prices: Record<string, { inputUSD: number; outputUSD: number; blend: number }> }[] {
  const db = getDb();
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const rows = db.prepare(
    'SELECT date, model_id, input_usd, output_usd, blend FROM daily_prices WHERE date >= ? ORDER BY date'
  ).all(cutoff) as { date: string; model_id: string; input_usd: number; output_usd: number; blend: number }[];

  const grouped: Record<string, Record<string, { inputUSD: number; outputUSD: number; blend: number }>> = {};
  for (const r of rows) {
    if (!grouped[r.date]) grouped[r.date] = {};
    grouped[r.date][r.model_id] = { inputUSD: r.input_usd, outputUSD: r.output_usd, blend: r.blend };
  }

  return Object.entries(grouped).map(([date, prices]) => ({ date, prices }));
}

// ── Cloud Prices (DB) ──

export interface DbCloudPrice {
  id: number;
  model_id: string;
  model_name: string;
  provider: string;
  cloud_badge: string;
  tier: string;
  input_usd: number;
  output_usd: number;
  region: string | null;
  source_url: string | null;
  scraped_at: string;
  updated_at: string;
}

export function getCloudPricesFromDb(): DbCloudPrice[] {
  const db = getDb();
  return db.prepare('SELECT * FROM cloud_prices ORDER BY model_id, input_usd').all() as DbCloudPrice[];
}

export function upsertCloudPrices(prices: Omit<DbCloudPrice, 'id' | 'updated_at'>[]): number {
  const db = getDb();
  const now = new Date().toISOString();
  const upsert = db.prepare(`
    INSERT INTO cloud_prices (model_id, model_name, provider, cloud_badge, tier, input_usd, output_usd, region, source_url, scraped_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET input_usd=excluded.input_usd, output_usd=excluded.output_usd, scraped_at=excluded.scraped_at, updated_at=excluded.updated_at
  `);
  let count = 0;
  const tx = db.transaction(() => {
    for (const p of prices) {
      // 기존 데이터 확인 (같은 모델+프로바이더+티어)
      const existing = db.prepare(
        'SELECT id FROM cloud_prices WHERE model_id=? AND provider=? AND tier=?'
      ).get(p.model_id, p.provider, p.tier) as { id: number } | undefined;

      if (existing) {
        db.prepare(
          'UPDATE cloud_prices SET input_usd=?, output_usd=?, source_url=?, scraped_at=?, updated_at=? WHERE id=?'
        ).run(p.input_usd, p.output_usd, p.source_url, p.scraped_at, now, existing.id);
      } else {
        upsert.run(p.model_id, p.model_name, p.provider, p.cloud_badge, p.tier, p.input_usd, p.output_usd, p.region, p.source_url, p.scraped_at, now);
      }
      count++;
    }
  });
  tx();
  return count;
}

export function deleteCloudPrice(id: number): void {
  const db = getDb();
  db.prepare('DELETE FROM cloud_prices WHERE id = ?').run(id);
}

export function getCloudPricesMeta(): { lastScraped: string | null; totalEntries: number; providers: string[] } {
  const db = getDb();
  const last = db.prepare('SELECT MAX(scraped_at) as last FROM cloud_prices').get() as { last: string | null };
  const total = db.prepare('SELECT COUNT(*) as cnt FROM cloud_prices').get() as { cnt: number };
  const providers = db.prepare('SELECT DISTINCT provider FROM cloud_prices ORDER BY provider').all() as { provider: string }[];
  return { lastScraped: last.last, totalEntries: total.cnt, providers: providers.map(p => p.provider) };
}

/** 전일 대비 변동률 계산 */
export function getChangesFromDb(models: LLMModel[]): Record<string, number> {
  const db = getDb();
  const dates = db.prepare(
    'SELECT DISTINCT date FROM daily_prices ORDER BY date DESC LIMIT 2'
  ).all() as { date: string }[];

  if (dates.length < 2) {
    return Object.fromEntries(models.map(m => [m.id, 0]));
  }

  const prevDate = dates[1].date;
  const prevRows = db.prepare(
    'SELECT model_id, blend FROM daily_prices WHERE date = ?'
  ).all(prevDate) as { model_id: string; blend: number }[];

  const prevMap = Object.fromEntries(prevRows.map(r => [r.model_id, r.blend]));
  const changes: Record<string, number> = {};

  for (const m of models) {
    const prev = prevMap[m.id];
    const cur = getBlend(m);
    if (prev && prev > 0) {
      changes[m.id] = ((cur - prev) / prev) * 100;
    } else {
      changes[m.id] = 0;
    }
  }
  return changes;
}
