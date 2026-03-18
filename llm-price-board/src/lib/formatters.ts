import { Currency, UnitMode } from '@/types';

export const getMultiplier = (unit: UnitMode) =>
  unit === '1m' ? 1 : unit === '1k' ? 0.001 : 0.000001;

export function formatPrice(usdPer1M: number, cur: Currency, unit: UnitMode): string {
  const v = usdPer1M * cur.rate * getMultiplier(unit);
  const s = cur.symbol;
  if (cur.code === 'KRW') {
    if (unit === '1m') return `${s}${Math.round(v).toLocaleString('ko-KR')}`;
    if (unit === '1k') return `${s}${v.toFixed(2)}`;
    return `${s}${v.toFixed(5)}`;
  }
  if (unit === '1m') return `${s}${v.toFixed(3)}`;
  if (unit === '1k') return `${s}${v.toFixed(5)}`;
  return `${s}${v.toFixed(8)}`;
}

export function formatUSD(usdPer1M: number, unit: UnitMode): string {
  const v = usdPer1M * getMultiplier(unit);
  if (unit === '1m') return `$${v.toFixed(3)}`;
  if (unit === '1k') return `$${v.toFixed(5)}`;
  return `$${v.toFixed(8)}`;
}
