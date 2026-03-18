# 데이터: 통화 목록 (`src/lib/currencies.ts`)

## 전체 구현

```typescript
import { Currency } from '@/types';

// 기본 환율 (fallback용, 2026-03 기준)
export const BASE_CURRENCIES: Currency[] = [
  { code: 'USD', symbol: '$',   name: '미국 달러',       flag: '🇺🇸', rate: 1.0000 },
  { code: 'KRW', symbol: '₩',   name: '한국 원',         flag: '🇰🇷', rate: 1370.0 },
  { code: 'EUR', symbol: '€',   name: '유로',            flag: '🇪🇺', rate: 0.9200 },
  { code: 'JPY', symbol: '¥',   name: '일본 엔',         flag: '🇯🇵', rate: 149.50 },
  { code: 'GBP', symbol: '£',   name: '영국 파운드',     flag: '🇬🇧', rate: 0.7900 },
  { code: 'CNY', symbol: '¥',   name: '중국 위안',       flag: '🇨🇳', rate: 7.2400 },
  { code: 'INR', symbol: '₹',   name: '인도 루피',       flag: '🇮🇳', rate: 83.200 },
  { code: 'SGD', symbol: 'S$',  name: '싱가포르 달러',   flag: '🇸🇬', rate: 1.3400 },
];
```

## 통화별 소수점 표시 정책

| 통화 | 단위 | 1M 토큰 기준 | 1K 토큰 기준 | 1 토큰 기준 |
|------|------|-------------|-------------|------------|
| KRW  | 정수 | `Math.round` | `.toFixed(2)` | `.toFixed(5)` |
| USD  | 소수 | `.toFixed(3)` | `.toFixed(5)` | `.toFixed(8)` |
| JPY  | 정수급 | `.toFixed(1)` | `.toFixed(4)` | `.toFixed(7)` |
| 기타 | 소수 | `.toFixed(3)` | `.toFixed(5)` | `.toFixed(8)` |

→ `src/lib/formatters.ts`의 `formatPrice()` 함수로 처리 (architecture/overview.md 참조)
