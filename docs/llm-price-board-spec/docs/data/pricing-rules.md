# 데이터: 가격 책정 규칙 (숨겨진 비용)

Survey에서 도출된 "보이지 않는 비용" 요소를 정리한다.
이 규칙들은 CostCalculator의 고급 옵션에서 사용한다.

## 1. 캐시 토큰 (Prompt Caching)

동일/유사한 프롬프트를 반복 호출하면 캐시된 입력 토큰에 할인 적용.

| 제공사 | 캐시 방식 | 할인율 | 필드 |
|--------|----------|--------|------|
| OpenAI | 자동 프롬프트 캐시 | 입력의 50~90% 할인 | `cachedInputUSD` |
| Anthropic | 명시적 cache write/read | 쓰기: 1.25x 추가, 읽기: ~90% 할인 | `cacheWriteUSD`, `cacheReadUSD` |
| Google | Context caching + 저장 비용 | 캐시 읽기 할인 + $1/1M토큰·시간 저장 | (향후) |
| DeepSeek | 자동 프롬프트 캐시 | 입력의 ~75% 할인 | `cachedInputUSD` |

### 비용 계산에서의 적용

사용자가 "캐시 적중률" 슬라이더(0~100%)를 설정하면:

```
실효 입력 단가 = inputUSD × (1 - hitRate) + cachedInputUSD × hitRate
```

Anthropic의 경우 첫 호출에 `cacheWriteUSD`가 부과되므로,
반복 호출 횟수를 고려한 평균 단가 계산이 필요:

```
Anthropic 평균 = (cacheWriteUSD × 1 + cacheReadUSD × (N-1)) / N
```

## 2. 추론/사고 토큰 (Reasoning Tokens)

`hasReasoning: true` 모델은 **보이지 않는 사고 토큰**이 생성되어 출력 토큰으로 과금.

### 제공사별 동작

| 제공사 | 모델 | 동작 |
|--------|------|------|
| OpenAI | o3, o4-mini | reasoning tokens가 출력에 포함, 사용자에게 미표시 |
| Anthropic | Opus/Sonnet extended thinking | billed thinking tokens ≠ visible tokens |
| Google | Gemini 2.5 thinking | thinking tokens가 출력에 포함 |
| DeepSeek | R1 | 추론 과정이 출력에 포함 |

### 비용 영향

- 실제 비용은 표시된 출력 토큰의 **1.5~5배**까지 높아질 수 있음
- UI에서 `reasoningMultiplier` 슬라이더(1.0x~5.0x, 기본 1.5x) 제공
- 추정치임을 명확히 표시: "⚠ 사고 토큰 1.5배 가정 포함"

```
실효 출력 비용 = outputTokens × reasoningMultiplier × outputUSD / 1M
```

## 3. 장문 컨텍스트 할증 (Long Context Surcharge)

특정 토큰 수 초과 시 단가가 상승하는 규칙.

| 제공사 | 모델 | 임계값 | 입력 할증 | 출력 할증 |
|--------|------|--------|----------|----------|
| OpenAI | GPT-5.4 | 272K | 2.0x | 1.5x |
| Anthropic | Opus/Sonnet | 200K | 프리미엄 | - |
| Google | Gemini 2.5 | 200K | 할증 적용 | - |

### CostCalculator에서의 적용

`enableLongCtxSurcharge` 토글이 켜져 있고 `inputTokens > longCtxThresholdK × 1000`이면:

```
할증된 입력 단가 = inputUSD × longCtxInputMul
할증된 출력 단가 = outputUSD × longCtxOutputMul
```

## 4. 언어별 토큰 세금 (Language Token Tax)

동일 내용이라도 언어에 따라 토큰 수가 다름. 한국어 사용자에게 핵심 차별화 기능.

| 언어 | 영어 대비 배수 | 실효 비용 | 비고 |
|------|------------|----------|------|
| 영어 | 1.0x | 100% | 기준 |
| 스페인어 | ~1.5x | ~67% | - |
| **한국어** | **1.6~2.0x** | **50~63%** | 주요 타겟 |
| 일본어 | ~1.8x | ~56% | - |
| 중국어 | ~1.5x | ~67% | - |
| 힌디어 | ~5.0x | ~20% | - |

### 향후 구현 방향

Phase 3+ 에서 사용자가 직접 한국어 텍스트를 입력하면
각 모델별 실제 토큰 수를 계산하여 비용을 표시하는 기능 추가 가능:

- OpenAI: `tiktoken` 라이브러리 (브라우저 WASM 가능)
- Anthropic: `/v1/messages/count_tokens` API 엔드포인트
- Google: SDK 내장 `countTokens()` 메서드

## 5. 기타 부가 비용 (향후 확장)

| 항목 | 설명 | 해당 제공사 |
|------|------|-----------|
| Search grounding | 검색 기반 답변 시 $35/1,000 요청 | Google |
| 도구 호출 | 도구 정의 토큰이 입력에 포함 | 전체 |
| 이미지 입력 | 해상도별 토큰 수 (예: 560 토큰) | OpenAI, Google, Anthropic |
| Context cache 저장 | $1/1M 토큰·시간 | Google |
