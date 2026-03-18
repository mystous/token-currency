# 컴포넌트: Compare 탭 — CompareCards, RadarChart

상세 명세는 `docs/features/04-compare.md` 참조.

## CompareCards (`src/components/compare/CompareCards.tsx`)

비교 항목 9개 구현. `lowerIsBetter` 로직으로 우세/열세 판단.

- 우세 카드: `border-[1.5px] border-teal-500`
- 우세 값: `text-teal-600 font-medium`
- 열세 값: `text-orange-600`

### 추가된 비교 항목

기존 7개에 2개 추가:

- **캐시 입력가**: `cachedInputUSD ?? cacheReadUSD ?? inputUSD` (낮을수록 좋음)
- **$/벤치1점**: `getBlend(m) / m.bench` (낮을수록 좋음, "성능 1점을 얻는 데 드는 비용")

## RadarChart (`src/components/compare/RadarChart.tsx`)

6개 축 정규화. `chart.js/auto` 사용.
`getMaxEfficiency()`, `Math.max(...MODELS.map(...))` 로 각 축 최대값 계산 후 0~100으로 정규화.
