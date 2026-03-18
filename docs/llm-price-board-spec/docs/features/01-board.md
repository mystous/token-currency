# Feature 01: 토큰 가격판 (Board)

기본 탭. LLM 모델별 토큰 가격을 환율 보드 형식으로 표시한다.

## UI 구성 요소

```
[FxStatusBadge]   실시간/폴백 상태

[TickerStrip]     ─ GPT-4o │ 4o mini │ Sonnet 4.6 │ ... ─

[UnitToggle]      1M tok │ 1K tok │ 1 tok
[SortSelect]      블렌디드 순 ▾

[CurrencySelector]
  🇺🇸 USD  🇰🇷 KRW ●  🇪🇺 EUR  🇯🇵 JPY  🇬🇧 GBP  🇨🇳 CNY  🇮🇳 INR  🇸🇬 SGD

[ModelGrid]  (grid-cols-2)
  [ModelCard] × N

[CostCalculator]
```

## TickerStrip

- MODELS 앞 8개를 가로 스크롤 띠로 표시
- 각 항목: 모델 짧은 이름 + 블렌디드 가격(선택 통화) + 등락률
- 8초마다 ±0.3% 범위 랜덤 변동 시뮬레이션 (API 연동 전)
- 상승 색상: `text-teal-600` (`#1D9E75`)
- 하락 색상: `text-orange-600` (`#D85A30`)

```tsx
// 등락 시뮬레이션 예시
useEffect(() => {
  const interval = setInterval(() => {
    setChanges(prev => MODELS.slice(0, 8).reduce((acc, m) => ({
      ...acc,
      [m.id]: ((m.id.length * 7 + 3) % 11 - 5) * 0.3 + (Math.random() * 0.2 - 0.1)
    }), {}));
  }, 8000);
  return () => clearInterval(interval);
}, []);
```

## CurrencySelector

- 8개 통화 칩 버튼
- 선택 상태: `border-blue-600 border-[1.5px] bg-blue-50 text-blue-700`
- 비선택: `border border-gray-200 text-gray-500`
- 각 칩에 환율 표시: `1 USD = 1,370 KRW`
- 환율은 `useFxRates()` 훅에서 받아옴

## ModelCard

```
┌─────────────────────────────────────┐
│ GPT-4o                   [프론티어] │
│ OpenAI · 128K                       │
├─────────────────────────────────────┤
│ 입력 /1M tok     ₩3,425      $2.500 │
│ 출력 /1M tok     ₩13,700    $10.000 │
│ 블렌디드 3:1     ₩5,144      $3.750 │
├─────────────────────────────────────┤
│ 성능/비용  [████████░░] 72%         │
└─────────────────────────────────────┘
```

**배지 스타일**:
| badge | bg | text |
|-------|-----|------|
| `frontier` | `bg-purple-100` | `text-purple-800` |
| `value` | `bg-teal-100` | `text-teal-800` |
| `fast` | `bg-amber-100` | `text-amber-700` |
| `open` | `bg-green-100` | `text-green-800` |

**효율 점수 계산**:
```typescript
const eff = m.bench / getBlend(m);
const effPct = Math.round(eff / maxEff * 100);  // maxEff = Math.max(...MODELS.map(getEff))
```

**정렬 옵션**:
- 블렌디드 순 (기본): `getBlend(a) - getBlend(b)`
- 입력가 순: `a.inputUSD - b.inputUSD`
- 출력가 순: `a.outputUSD - b.outputUSD`
- 효율 순: `getEff(b) - getEff(a)` (내림차순)

## CostCalculator

### 기본 입력 (3개)

```
입력 토큰: [10,000]   출력 토큰: [2,000]   호출 횟수/월: [1,000]
```

### 고급 옵션 (접기/펼치기, 기본 접힘)

```
▶ 고급 옵션
  캐시 적중률:   [──●──────────] 0%     ← 슬라이더 0~100
  추론 토큰 배수: [──────●──────] 1.5x   ← 슬라이더 1.0~5.0 (hasReasoning 모델만)
  ☑ 장문 할증 자동 적용                  ← 체크박스 (입력토큰 > 임계값 시 자동 감지)
```

### 결과 카드 6개 (가장 저렴한 순)

```
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ Gemini Flash │ │ GPT-4o mini  │ │ Haiku 4.5    │
│ ₩54,795      │ │ ₩205,500     │ │ ₩1,232,000   │
│ $39.99/월    │ │ $149.99/월   │ │ $899.99/월   │
│              │ │              │ │ ⚠ 추론 1.5x  │
└──────────────┘ ...
```

→ `hasReasoning` 모델은 카드에 "⚠ 추론 {n}x 가정" 표시

### 비용 계산 공식

기본:
```typescript
const costUSD = (model.inputUSD * inputTokens + model.outputUSD * outputTokens)
                / 1_000_000 * callsPerMonth;
```

고급 (캐싱 + 추론 + 장문 반영):
```typescript
import { calcAdvancedCost } from '@/lib/models';
const costUSD = calcAdvancedCost(model, {
  inputTokens, outputTokens, callsPerMonth,
  cacheHitRate, reasoningMultiplier, enableLongCtxSurcharge,
});
```

→ `calcAdvancedCost` 상세: [models-utils.md](../data/models-utils.md)
→ 가격 규칙 상세: [pricing-rules.md](../data/pricing-rules.md)
