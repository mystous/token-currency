# API: 환율 라우트 (`/api/fx`)

## 파일 위치
`src/app/api/fx/route.ts`

## 동작 방식

1. in-memory 캐시 확인 (TTL: 5분)
2. 캐시 유효 → 즉시 반환
3. 캐시 만료 + API 키 있음 → OpenExchangeRates 호출
4. API 키 없음 또는 오류 → FALLBACK_RATES 반환

## 전체 구현

```typescript
import { NextResponse } from 'next/server';

const CACHE_TTL_MS = 5 * 60 * 1000;
const TARGET_SYMBOLS = 'KRW,EUR,JPY,GBP,CNY,INR,SGD';

let cache: { rates: Record<string, number>; ts: number } | null = null;

const FALLBACK_RATES: Record<string, number> = {
  KRW: 1370.0,
  EUR: 0.920,
  JPY: 149.5,
  GBP: 0.790,
  CNY: 7.240,
  INR: 83.20,
  SGD: 1.340,
};

export async function GET() {
  // 캐시 히트
  if (cache && Date.now() - cache.ts < CACHE_TTL_MS) {
    return NextResponse.json({
      rates: cache.rates,
      source: 'cache',
      cachedAt: new Date(cache.ts).toISOString(),
    });
  }

  const appId = process.env.OPENEXCHANGERATES_APP_ID;

  // API 키 없음 → fallback
  if (!appId) {
    return NextResponse.json({
      rates: FALLBACK_RATES,
      source: 'fallback',
      reason: 'no_api_key',
    });
  }

  // 실제 API 호출
  try {
    const res = await fetch(
      `https://openexchangerates.org/api/latest.json?app_id=${appId}&symbols=${TARGET_SYMBOLS}`,
      { next: { revalidate: 300 } }
    );

    if (!res.ok) throw new Error(`OpenExchangeRates ${res.status}`);

    const json = await res.json();
    cache = { rates: json.rates, ts: Date.now() };

    return NextResponse.json({
      rates: json.rates,
      source: 'live',
      timestamp: json.timestamp,
    });
  } catch (err) {
    console.error('[/api/fx] fetch failed:', err);
    return NextResponse.json({
      rates: FALLBACK_RATES,
      source: 'fallback',
      reason: 'fetch_error',
    });
  }
}
```

## 응답 형식

```json
{
  "rates": {
    "KRW": 1371.25,
    "EUR": 0.9187,
    "JPY": 149.82,
    "GBP": 0.7923,
    "CNY": 7.2514,
    "INR": 83.24,
    "SGD": 1.3412
  },
  "source": "live",
  "timestamp": 1742305200
}
```

`source` 값:
- `"live"` — OpenExchangeRates 실시간
- `"cache"` — 5분 이내 캐시
- `"fallback"` — API 키 없거나 오류

## useFxRates 훅 (`src/hooks/useFxRates.ts`)

```typescript
'use client';
import useSWR from 'swr';
import { Currency } from '@/types';
import { BASE_CURRENCIES } from '@/lib/currencies';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export function useFxRates() {
  const { data, error, isLoading } = useSWR('/api/fx', fetcher, {
    refreshInterval: 30_000,
    revalidateOnFocus: false,
    dedupingInterval: 10_000,
  });

  const currencies: Currency[] = BASE_CURRENCIES.map(c => ({
    ...c,
    rate: c.code === 'USD' ? 1.0 : (data?.rates?.[c.code] ?? c.rate),
  }));

  return {
    currencies,
    isLoading,
    isError: !!error,
    isLive: data?.source === 'live',
    isFallback: data?.source === 'fallback',
    lastUpdated: data ? new Date() : null,
  };
}
```

## FxStatusBadge 컴포넌트

```tsx
// src/components/layout/FxStatusBadge.tsx
interface Props {
  isLoading: boolean;
  isLive: boolean;
  isFallback: boolean;
}

export function FxStatusBadge({ isLoading, isLive, isFallback }: Props) {
  if (isLoading) return (
    <span className="text-xs text-gray-400">환율 로딩 중…</span>
  );
  if (isLive) return (
    <span className="inline-flex items-center gap-1.5 text-xs text-teal-700 bg-teal-50 px-2 py-1 rounded-full">
      <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
      실시간 환율
    </span>
  );
  return (
    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
      기준 환율 (폴백)
    </span>
  );
}
```

## 환경 변수

```bash
# .env.local
OPENEXCHANGERATES_APP_ID=your_app_id_here
```

OpenExchangeRates 무료 플랜: 월 1,000회 요청
→ 30초 폴링 × 24시간 × 30일 = 86,400회 → 서버 캐시 5분 적용 시 약 8,640회로 절약
