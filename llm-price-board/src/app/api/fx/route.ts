import { NextResponse } from 'next/server';

const CACHE_TTL_MS = 5 * 60 * 1000;
const TARGET_SYMBOLS = 'KRW,EUR,JPY,GBP,CNY,INR,SGD';
let cache: { rates: Record<string, number>; ts: number } | null = null;

const FALLBACK_RATES: Record<string, number> = {
  KRW: 1370.0, EUR: 0.920, JPY: 149.5, GBP: 0.790, CNY: 7.240, INR: 83.20, SGD: 1.340,
};

export async function GET() {
  if (cache && Date.now() - cache.ts < CACHE_TTL_MS) {
    return NextResponse.json({ rates: cache.rates, source: 'cache', cachedAt: new Date(cache.ts).toISOString() });
  }
  const appId = process.env.OPENEXCHANGERATES_APP_ID;
  if (!appId) {
    return NextResponse.json({ rates: FALLBACK_RATES, source: 'fallback', reason: 'no_api_key' });
  }
  try {
    const res = await fetch(`https://openexchangerates.org/api/latest.json?app_id=${appId}&symbols=${TARGET_SYMBOLS}`, { next: { revalidate: 300 } });
    if (!res.ok) throw new Error(`OpenExchangeRates ${res.status}`);
    const json = await res.json();
    cache = { rates: json.rates, ts: Date.now() };
    return NextResponse.json({ rates: json.rates, source: 'live', timestamp: json.timestamp });
  } catch {
    return NextResponse.json({ rates: FALLBACK_RATES, source: 'fallback', reason: 'fetch_error' });
  }
}
