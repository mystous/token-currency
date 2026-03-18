import fs from 'fs';
import path from 'path';
import { LLMModel } from '@/types';
import { getBlend } from './models';

export interface PriceSnapshot {
  date: string; // YYYY-MM-DD
  prices: Record<string, { inputUSD: number; outputUSD: number; blend: number }>;
}

const HISTORY_PATH = path.join(process.cwd(), 'data', 'price-history.json');

export function loadHistory(): PriceSnapshot[] {
  try {
    if (!fs.existsSync(HISTORY_PATH)) return [];
    const raw = fs.readFileSync(HISTORY_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveSnapshot(models: LLMModel[]): PriceSnapshot {
  const today = new Date().toISOString().slice(0, 10);
  const history = loadHistory();

  // 오늘 이미 있으면 업데이트
  const existing = history.findIndex(s => s.date === today);
  const snapshot: PriceSnapshot = {
    date: today,
    prices: Object.fromEntries(
      models.map(m => [m.id, { inputUSD: m.inputUSD, outputUSD: m.outputUSD, blend: getBlend(m) }])
    ),
  };

  if (existing >= 0) {
    history[existing] = snapshot;
  } else {
    history.push(snapshot);
    // 최대 365일 유지
    if (history.length > 365) history.shift();
  }

  // 디렉토리 확인
  const dir = path.dirname(HISTORY_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  fs.writeFileSync(HISTORY_PATH, JSON.stringify(history, null, 2));
  return snapshot;
}

export function getChanges(models: LLMModel[]): Record<string, number> {
  const history = loadHistory();
  if (history.length < 2) {
    // 히스토리 1일 미만이면 0%
    return Object.fromEntries(models.map(m => [m.id, 0]));
  }

  const prev = history[history.length - 2];
  const changes: Record<string, number> = {};
  for (const m of models) {
    const prevBlend = prev.prices[m.id]?.blend;
    const curBlend = getBlend(m);
    if (prevBlend && prevBlend > 0) {
      changes[m.id] = ((curBlend - prevBlend) / prevBlend) * 100;
    } else {
      changes[m.id] = 0;
    }
  }
  return changes;
}
