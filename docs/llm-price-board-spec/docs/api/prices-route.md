# API: LLM 가격 라우트 (`/api/prices`)

## 파일 위치
`src/app/api/prices/route.ts`

## Phase 1: 정적 반환 (기본 구현)

API 연동 전에는 `src/lib/models.ts`의 하드코딩 데이터를 그대로 반환한다.

```typescript
import { NextResponse } from 'next/server';
import { MODELS } from '@/lib/models';
import { CLOUD_PRICES } from '@/lib/cloudPrices';

export async function GET() {
  return NextResponse.json({
    models: MODELS,
    cloudPrices: CLOUD_PRICES,
    source: 'static',
    updatedAt: '2026-03-18',
  });
}
```

## Phase 2: PricePerToken API 연동 (선택 구현)

PricePerToken(pricepertoken.com)은 MCP 서버를 제공하므로
직접 HTTP API 대신 크롤러 방식으로 구현한다.

```typescript
// 캐시: 1시간
const CACHE_TTL_MS = 60 * 60 * 1000;
let cache: { data: any; ts: number } | null = null;

export async function GET() {
  if (cache && Date.now() - cache.ts < CACHE_TTL_MS) {
    return NextResponse.json({ ...cache.data, source: 'cache' });
  }

  // 직접 구현: lib/models.ts 수동 업데이트 방식 권장
  // 자동화 원할 경우: GitHub Actions 크론으로 models.ts 업데이트 후 배포
  return NextResponse.json({
    models: MODELS,
    cloudPrices: CLOUD_PRICES,
    source: 'static',
    updatedAt: '2026-03-18',
  });
}
```

## useLLMPrices 훅 (`src/hooks/useLLMPrices.ts`)

```typescript
'use client';
import useSWR from 'swr';
import { LLMModel, CloudPrice } from '@/types';
import { MODELS as STATIC_MODELS } from '@/lib/models';
import { CLOUD_PRICES as STATIC_CLOUD } from '@/lib/cloudPrices';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export function useLLMPrices() {
  const { data, isLoading } = useSWR('/api/prices', fetcher, {
    refreshInterval: 5 * 60 * 1000,  // 5분
    revalidateOnFocus: false,
  });

  return {
    models: (data?.models ?? STATIC_MODELS) as LLMModel[],
    cloudPrices: (data?.cloudPrices ?? STATIC_CLOUD) as CloudPrice[],
    isLoading,
    source: data?.source ?? 'static',
    updatedAt: data?.updatedAt,
  };
}
```

## 가격 데이터 버저닝

모든 가격 응답에 메타데이터를 포함하여 데이터 신뢰도를 명시한다:

```typescript
interface PriceResponse {
  models: LLMModel[];
  cloudPrices: CloudPrice[];
  source: 'static' | 'cache' | 'openrouter';
  updatedAt: string;         // ISO 8601 날짜
  dataVersion: string;       // 예: "2026-03-18-v2"
  sourcesChecked?: string[]; // 확인한 출처 URL 목록
}
```

## 가격 업데이트 전략

| 방식 | 구현 복잡도 | 신선도 | 추천 |
|------|------------|--------|------|
| 수동 업데이트 (models.ts 직접 수정) | 낮음 | 필요시 | Phase 1 |
| OpenRouter API | 낮음 (무료) | 실시간 | **Phase 3 추천** |
| GitHub Actions 크론 | 중간 | 일 1회 | Phase 3+ |
| 공식 가격 페이지 변경 감지 | 높음 | 실시간 | Phase 4 |

### OpenRouter API 활용 (추천)

OpenRouter는 공개 API로 실시간 가격 조회 가능:

```typescript
// GET https://openrouter.ai/api/v1/models
// 인증 불필요, CORS 허용, 60+ 프로바이더

const res = await fetch('https://openrouter.ai/api/v1/models');
const { data } = await res.json();
// data[i].id              = 모델 ID ("openai/gpt-4o" 등)
// data[i].pricing.prompt  = USD per token (1 token 단위)
// data[i].pricing.completion = USD per token
// data[i].context_length  = 컨텍스트 윈도우 크기
```

변환:
```typescript
const inputUSD  = parseFloat(model.pricing.prompt)     * 1_000_000; // per 1M
const outputUSD = parseFloat(model.pricing.completion) * 1_000_000; // per 1M
```

### 보조 데이터 소스

| 소스 | 용도 | URL |
|------|------|-----|
| OpenRouter Models API | 실시간 가격 (마크업 0%) | `openrouter.ai/api/v1/models` |
| PricePerToken | 일간 변동 감지, 벤치마크 | `pricepertoken.com` |
| LLM-Prices.com | GitHub 오픈소스 가격 DB | GitHub 레포 |
| 공식 가격 페이지 | 최종 확인 (스냅샷) | 각 제공사 |

### 가격 변경 감지 (Phase 4)

향후 구현 시 변경 감지 알고리즘:
1. 일 1회 GitHub Actions 크론으로 OpenRouter API 호출
2. 기존 `models.ts` 데이터와 diff 비교
3. 변동 감지 시 자동 PR 생성 + Slack/Discord 웹훅 알림
4. 임계값 기반 필터링 (>5% 변동 시에만 알림)
