# Feature 04: 모델 상세 비교 (Compare)

두 모델을 나란히 7개 항목으로 비교하고 레이더 차트로 강약점을 시각화한다.

## UI 구성 요소

```
[셀렉트 A]  GPT-4o ▾       [셀렉트 B]  Claude Sonnet 4.6 ▾

[CompareCards]  (grid-cols-2)
  [CardA]                    [CardB ← 우세 카드: teal 테두리]

[RadarChart]  (height: 220px)
```

## CompareCards 명세

### 비교 항목 (9개)

```typescript
const compareRows = [
  { key: '입력가 /1M',    valueA: a.inputUSD,      valueB: b.inputUSD,      lowerIsBetter: true  },
  { key: '출력가 /1M',    valueA: a.outputUSD,     valueB: b.outputUSD,     lowerIsBetter: true  },
  { key: '블렌디드 3:1',  valueA: getBlend(a),     valueB: getBlend(b),     lowerIsBetter: true  },
  { key: '캐시 입력가',   valueA: getCachedInput(a), valueB: getCachedInput(b), lowerIsBetter: true },
  { key: '벤치마크 점수', valueA: a.bench,          valueB: b.bench,         lowerIsBetter: false },
  { key: '$/벤치1점',     valueA: getCostPerBench(a), valueB: getCostPerBench(b), lowerIsBetter: true },
  { key: '생성 속도',     valueA: a.speed,          valueB: b.speed,         lowerIsBetter: false },
  { key: '컨텍스트',      valueA: a.ctxN,           valueB: b.ctxN,          lowerIsBetter: false },
  { key: '성능/비용 효율',valueA: getEff(a),        valueB: getEff(b),       lowerIsBetter: false },
];

// 캐시 입력가: cachedInputUSD 또는 cacheReadUSD, 없으면 inputUSD
const getCachedInput = (m: LLMModel) =>
  m.cachedInputUSD ?? m.cacheReadUSD ?? m.inputUSD;

// 달러당 벤치마크 1점 비용 (낮을수록 좋음)
const getCostPerBench = (m: LLMModel) =>
  m.bench > 0 ? getBlend(m) / m.bench : Infinity;
```

**추가 항목 설명**:
- **캐시 입력가**: 캐시 적중 시 입력 단가. 반복 호출이 많은 워크로드에서 핵심 비교 지표
- **$/벤치1점**: 블렌디드 가격을 벤치마크 점수로 나눈 값. "성능 1점을 얻는 데 드는 비용"

### 우세 판단 및 스타일

```typescript
const isAWinning = (row) => row.lowerIsBetter ? row.valueA < row.valueB : row.valueA > row.valueB;

// 항목별 값 색상
const valueClass = (winning, losing) =>
  winning ? 'text-teal-600 font-medium' :
  losing  ? 'text-orange-600' :
  'text-gray-900';

// 우세한 카드 테두리
const cardBorder = (wins, otherWins) =>
  wins > otherWins ? 'border-[1.5px] border-teal-500' : 'border border-gray-200';
```

### 카드 하단 요약

```tsx
<div className={`mt-3 text-xs ${aWins > bWins ? 'text-teal-600' : 'text-gray-400'}`}>
  {aWins}개 항목에서 우세 {aWins > bWins ? '👑' : ''}
</div>
```

## RadarChart 명세 (Chart.js Radar)

### 6개 축

```typescript
const radarLabels = ['벤치마크', '속도', '컨텍스트', '효율', '저비용(입력)', '저비용(출력)'];
```

### 정규화 함수

```typescript
const maxSpeed = Math.max(...MODELS.map(m => m.speed));
const maxCtx   = Math.max(...MODELS.map(m => m.ctxN));
const maxEff   = Math.max(...MODELS.map(getEff));
const maxInput = Math.max(...MODELS.map(m => m.inputUSD));
const maxOut   = Math.max(...MODELS.map(m => m.outputUSD));

const normalize = (model: LLMModel) => [
  Math.round(model.bench),                               // 벤치마크 (이미 0~100)
  Math.round(model.speed / maxSpeed * 100),              // 속도
  Math.round(model.ctxN  / maxCtx   * 100),              // 컨텍스트
  Math.round(getEff(model) / maxEff  * 100),             // 효율
  Math.round((1 - model.inputUSD  / maxInput) * 100),    // 저비용 입력 (역수)
  Math.round((1 - model.outputUSD / maxOut  ) * 100),    // 저비용 출력 (역수)
];
```

### Chart.js 설정

```typescript
{
  type: 'radar',
  data: {
    labels: radarLabels,
    datasets: [
      {
        label: modelA.short,
        data: normalize(modelA),
        borderColor: '#185FA5',
        backgroundColor: '#185FA533',
        borderWidth: 2,
        pointRadius: 3,
      },
      {
        label: modelB.short,
        data: normalize(modelB),
        borderColor: '#D85A30',
        backgroundColor: '#D85A3033',
        borderWidth: 2,
        pointRadius: 3,
      }
    ]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { font: { size: 11 }, boxWidth: 12 } }
    },
    scales: {
      r: {
        min: 0, max: 100,
        ticks: { stepSize: 25, backdropColor: 'transparent', font: { size: 10 } },
        grid: { color: 'rgba(128,128,128,0.15)' },
        pointLabels: { font: { size: 11 } }
      }
    }
  }
}
```

## 가격 표시 (비교 카드)

가격 항목은 현지 통화 + USD 동시 표시:

```tsx
// 입력가 행 예시
<span className={valueClass(aWinning, aLosing)}>
  {formatPrice(model.inputUSD, currency, unit)}
  <span className="text-gray-400 text-[10px] ml-1">{formatUSD(model.inputUSD, unit)}</span>
</span>
```
