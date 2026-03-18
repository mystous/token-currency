# 아키텍처 개요

## 기술 스택

| 레이어 | 선택 | 이유 |
|--------|------|------|
| 프레임워크 | Next.js 14 (App Router) | API Route + SSR + Vercel 배포 일체화 |
| 언어 | TypeScript | 가격/통화 계산 오류 방지 |
| 스타일 | Tailwind CSS | 빠른 반응형 구현 |
| 차트 | Chart.js + react-chartjs-2 | 번들 크기 vs 기능 균형 |
| 서버 상태 | SWR | 자동 폴링, 포커스 재검증 |
| 배포 | Vercel | Edge Cache + Cron 지원 |

## 디렉토리 구조

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                  ← 루트: 탭 상태 관리
│   ├── globals.css
│   └── api/
│       ├── fx/route.ts           ← 환율 프록시 (캐시 5분)
│       └── prices/route.ts       ← LLM 가격 (캐시 1시간)
│
├── components/
│   ├── layout/
│   │   ├── TabBar.tsx
│   │   └── TickerStrip.tsx
│   ├── board/
│   │   ├── BoardPage.tsx
│   │   ├── ModelCard.tsx
│   │   ├── ModelGrid.tsx
│   │   ├── CurrencySelector.tsx
│   │   └── CostCalculator.tsx
│   ├── cloud/
│   │   ├── CloudPage.tsx
│   │   └── CloudTable.tsx
│   ├── trend/
│   │   ├── TrendPage.tsx
│   │   └── TrendChart.tsx
│   └── compare/
│       ├── ComparePage.tsx
│       ├── CompareCards.tsx
│       └── RadarChart.tsx
│
├── hooks/
│   ├── useFxRates.ts             ← SWR 환율 폴링 (30초)
│   └── useLLMPrices.ts           ← SWR 가격 폴링 (5분)
│
├── lib/
│   ├── models.ts                 ← 모델 마스터 데이터 + 계산 유틸
│   ├── cloudPrices.ts            ← 클라우드 가격 데이터
│   ├── currencies.ts             ← 통화 기본 데이터
│   ├── priceHistory.ts           ← 히스토리 시뮬레이션
│   └── formatters.ts             ← 통화 포맷 유틸
│
└── types/
    └── index.ts                  ← 공통 TypeScript 인터페이스
```

## TypeScript 타입 정의 (`src/types/index.ts`)

```typescript
export type BadgeType   = 'frontier' | 'value' | 'fast' | 'open' | 'reasoning';
export type UnitMode    = '1m' | '1k' | '1';
export type SortMode    = 'blend' | 'input' | 'output' | 'efficiency';
export type CloudBadge  = 'direct' | 'aws' | 'azure' | 'gcp' | 'together' | 'fireworks' | 'deepinfra';
export type TierType    = 'Standard' | 'Batch' | 'Provisioned' | 'Priority' | 'Flex';

export interface LLMModel {
  id: string;
  name: string;
  short: string;           // 티커용 ≤12자
  provider: string;
  badge: BadgeType;
  inputUSD: number;        // per 1M tokens
  outputUSD: number;       // per 1M tokens

  // ── 캐싱 가격 (선택) ──
  cachedInputUSD?: number; // 캐시 히트 시 입력 단가 (OpenAI: 입력의 ~10%)
  cacheWriteUSD?: number;  // 캐시 쓰기 단가 (Anthropic 전용)
  cacheReadUSD?: number;   // 캐시 읽기 단가 (Anthropic 전용)

  // ── 추론/사고 토큰 ──
  hasReasoning?: boolean;  // 사고 토큰 생성 모델 (o3, o4-mini, R1, extended thinking 등)

  // ── 장문 컨텍스트 할증 ──
  longCtxThresholdK?: number;  // K 단위 임계값 (예: 200, 272)
  longCtxInputMul?: number;    // 입력 할증 배수 (예: 2.0)
  longCtxOutputMul?: number;   // 출력 할증 배수 (예: 1.5)

  bench: number;           // 0~100
  speed: number;           // tokens/sec
  ctx: string;             // "128K"
  ctxN: number;            // K 단위 숫자
}

export interface CloudPrice {
  modelId: string;
  provider: string;
  cloudBadge: CloudBadge;
  tier: TierType;
  inputUSD: number;
  outputUSD: number;
  region?: string;
  notes?: string;
}

export interface Currency {
  code: string;
  symbol: string;
  name: string;
  flag: string;
  rate: number;            // vs USD
}

export interface SharedProps {
  unit: UnitMode;
  currency: string;        // code
  currencies: Currency[];
}

// ── 고급 비용 계산 옵션 ──
export interface CostCalcOptions {
  inputTokens: number;
  outputTokens: number;
  callsPerMonth: number;
  cacheHitRate: number;         // 0~1 (캐시 적중 비율)
  reasoningMultiplier: number;  // 사고 토큰 배수 (1.0~5.0, 기본 1.0)
  enableLongCtxSurcharge: boolean; // 장문 할증 자동 적용
}
```

## 포맷 유틸 (`src/lib/formatters.ts`)

```typescript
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
```

## 고급 비용 계산 공식

기본 공식:
```
비용 = (입력토큰 × 입력단가 + 출력토큰 × 출력단가) / 1,000,000 × 호출횟수
```

캐싱 적용 시:
```
입력비용 = 입력토큰 × ((1 - cacheHitRate) × inputUSD + cacheHitRate × cachedInputUSD) / 1M
```

추론 토큰 포함 시:
```
출력비용 = 출력토큰 × reasoningMultiplier × outputUSD / 1M
```

장문 할증 적용 시 (입력토큰 > longCtxThresholdK × 1000):
```
입력단가 = inputUSD × longCtxInputMul
출력단가 = outputUSD × longCtxOutputMul
```

## 설계 결정

| 항목 | 결정 | 이유 |
|------|------|------|
| 가격 저장 단위 | USD per 1M tokens | 업계 표준, 변환은 표시 시점에만 |
| 블렌디드 비율 | 입력 75% + 출력 25% | 실제 평균 사용 패턴 |
| 환율 폴링 | 30초 SWR | openexchangerates 무료 1000req/월 절약 |
| 가격 폴링 | 5분 SWR | LLM 가격은 일 단위 변동 |
| 서버 캐시 | Route Handler in-memory | Vercel Edge 캐시 병행 |
| 히스토리 | 결정적 시뮬레이션 | 실제 DB 구축 전 UX 확인용 |
| 캐시 토큰 가격 | 선택 필드 | 제공사별 캐싱 정책이 다름 (OpenAI vs Anthropic) |
| 추론 토큰 | 배수 기반 추정 | 실제 사고 토큰 수는 실행 전 예측 불가 |
| 장문 할증 | 임계값 자동 감지 | 제공사별 임계값 상이 (200K/272K) |
