# 데이터: 모델 유틸 함수 및 업데이트 가이드

→ 모델 마스터 데이터: [models.md](./models.md)

## 유틸 함수

```typescript
// 블렌디드 가격 (입력 75% + 출력 25%)
export const getBlend = (m: LLMModel): number =>
  m.inputUSD * 0.75 + m.outputUSD * 0.25;

// 성능/비용 효율
export const getEfficiency = (m: LLMModel): number => {
  const blend = getBlend(m);
  return blend > 0 ? m.bench / blend : 0;
};

export const getMaxEfficiency = (): number =>
  Math.max(...MODELS.map(getEfficiency));

// 고급 비용 계산 (캐싱 + 추론 + 장문 할증 반영)
export function calcAdvancedCost(
  model: LLMModel,
  opts: CostCalcOptions
): number {
  const { inputTokens, outputTokens, callsPerMonth,
          cacheHitRate, reasoningMultiplier, enableLongCtxSurcharge } = opts;

  // 1. 입력 단가 결정 (캐싱 반영)
  let effectiveInputUSD = model.inputUSD;
  if (cacheHitRate > 0) {
    const cachedRate = model.cachedInputUSD ?? model.cacheReadUSD ?? model.inputUSD;
    effectiveInputUSD = model.inputUSD * (1 - cacheHitRate) + cachedRate * cacheHitRate;
  }

  // 2. 장문 할증 적용
  let inputMul = 1.0;
  let outputMul = 1.0;
  if (enableLongCtxSurcharge && model.longCtxThresholdK) {
    if (inputTokens > model.longCtxThresholdK * 1000) {
      inputMul = model.longCtxInputMul ?? 1.0;
      outputMul = model.longCtxOutputMul ?? 1.0;
    }
  }

  // 3. 추론 토큰 배수 적용
  const effReasoningMul = model.hasReasoning ? reasoningMultiplier : 1.0;

  // 4. 최종 비용
  const inputCost  = effectiveInputUSD * inputMul * inputTokens / 1_000_000;
  const outputCost = model.outputUSD * outputMul * effReasoningMul * outputTokens / 1_000_000;
  return (inputCost + outputCost) * callsPerMonth;
}
```

## 배지 기준

| badge | 기준 | 색상 |
|-------|------|------|
| `frontier` | 최고 성능 계열 (GPQA 70+ 또는 벤치 상위 30%) | `bg-purple-100 text-purple-800` |
| `reasoning` | 사고/추론 토큰 생성 모델 (o3, R1, extended thinking) | `bg-indigo-100 text-indigo-800` |
| `value` | 성능/비용 효율 우수 (효율 점수 상위 40%) | `bg-teal-100 text-teal-800` |
| `fast` | 생성 속도 150+ tok/s 이상 | `bg-amber-100 text-amber-700` |
| `open` | 오픈소스 가중치 공개 모델 | `bg-green-100 text-green-800` |

## 데이터 업데이트 방법

모델 가격이 변경되면 해당 `inputUSD` / `outputUSD` 값만 수정한다.
벤치마크(`bench`)와 속도(`speed`)는 분기 단위로 재측정해 업데이트한다.

### 캐싱 가격 차이점

| 제공사 | 캐싱 모델 | 필드 매핑 |
|--------|----------|----------|
| OpenAI | Prompt caching (자동) | `cachedInputUSD` = 입력 대비 50~90% 할인 |
| Anthropic | Explicit cache write/read | `cacheWriteUSD` (쓰기), `cacheReadUSD` (읽기) |
| Google | Context caching + 저장 비용 | `cachedInputUSD` (향후 추가) |
| DeepSeek | Prompt caching | `cachedInputUSD` = 입력 대비 ~75% 할인 |

### 추론 토큰 주의사항

- `hasReasoning: true` 모델은 **보이지 않는 사고 토큰**이 출력 토큰으로 과금됨
- 실제 비용은 표시된 출력 토큰의 **1.5~5배**까지 높아질 수 있음
- Anthropic: `billed thinking tokens` ≠ `visible tokens` (명확히 구분)
- UI에서 추론 배수 슬라이더(1.0x~5.0x)를 제공하여 사용자가 조정 가능하게

### 장문 할증 임계값

| 제공사 | 임계값 | 입력 할증 | 출력 할증 |
|--------|--------|----------|----------|
| OpenAI (GPT-5.4) | 272K tokens | 2.0x | 1.5x |
| Anthropic | 200K tokens | 프리미엄 적용 | - |
| Google (Gemini) | 200K tokens | 장문 할증 | - |
