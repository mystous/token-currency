import { NextResponse } from 'next/server';
import Database from 'better-sqlite3';
import path from 'path';
import { PRICE_HISTORY } from '@/lib/backfill';
import { MODELS, getBlend } from '@/lib/models';

export const dynamic = 'force-dynamic';

export async function POST() {
  const DB_PATH = path.join(process.cwd(), 'data', 'prices.db');
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS daily_prices (
      date TEXT NOT NULL,
      model_id TEXT NOT NULL,
      input_usd REAL NOT NULL,
      output_usd REAL NOT NULL,
      blend REAL NOT NULL,
      PRIMARY KEY (date, model_id)
    )
  `);

  const insert = db.prepare(
    'INSERT OR IGNORE INTO daily_prices (date, model_id, input_usd, output_usd, blend) VALUES (?, ?, ?, ?, ?)'
  );

  // 날짜별로 그룹화: 각 모델의 해당 날짜 기준 최신 가격 적용
  const allDates = new Set<string>();
  const events: Record<string, Record<string, { inputUSD: number; outputUSD: number }>> = {};

  // 이벤트 정렬
  const sorted = [...PRICE_HISTORY].sort((a, b) => a.date.localeCompare(b.date));

  // 날짜 범위: 첫 이벤트 ~ 오늘, 주 1회 샘플링
  const startDate = new Date(sorted[0].date);
  const endDate = new Date();
  const currentPrices: Record<string, { inputUSD: number; outputUSD: number }> = {};

  let eventIdx = 0;
  let inserted = 0;
  const d = new Date(startDate);

  while (d <= endDate) {
    const dateStr = d.toISOString().slice(0, 10);

    // 이 날짜까지의 가격 이벤트 적용
    while (eventIdx < sorted.length && sorted[eventIdx].date <= dateStr) {
      const ev = sorted[eventIdx];
      currentPrices[ev.modelId] = { inputUSD: ev.inputUSD, outputUSD: ev.outputUSD };
      eventIdx++;
    }

    // 주 1회 (월요일) 또는 이벤트 발생일에 스냅샷 저장
    const isMonday = d.getDay() === 1;
    const isEventDay = sorted.some(ev => ev.date === dateStr);

    if (isMonday || isEventDay) {
      for (const [modelId, price] of Object.entries(currentPrices)) {
        const blend = price.inputUSD * 0.75 + price.outputUSD * 0.25;
        insert.run(dateStr, modelId, price.inputUSD, price.outputUSD, blend);
        inserted++;
      }
    }

    d.setDate(d.getDate() + 1);
  }

  db.close();

  return NextResponse.json({
    message: 'Backfill complete',
    eventsProcessed: PRICE_HISTORY.length,
    rowsInserted: inserted,
  });
}
