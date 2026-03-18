# Feature 03: 가격 트렌드 차트 (Trend)

두 모델의 가격 변동 트렌드를 시계열 Line 차트로 시각화한다.

## UI 구성 요소

```
[모델 셀렉트 1] [모델 셀렉트 2] [기간 셀렉트]

[범례]  ■ GPT-4o 블렌디드   ■ Claude Sonnet 4.6 블렌디드

[TrendChart]  (height: 280px)

※ 과거 데이터는 시뮬레이션 기반 추정치 · 단위: ₩ / 1M 토큰
```

## TrendChart 명세 (Chart.js Line)

```typescript
// chart 설정
{
  type: 'line',
  data: {
    labels: monthLabels,      // ["'25.3", "'25.4", ... "'26.3"]
    datasets: [
      {
        label: model1.short,
        data: history1local,  // 선택 통화 변환값
        borderColor: '#185FA5',
        backgroundColor: '#185FA522',
        borderWidth: 2,
        pointRadius: 2,
        tension: 0.3,
        fill: true,
      },
      {
        label: model2.short,
        data: history2local,
        borderColor: '#D85A30',
        backgroundColor: '#D85A3022',
        borderWidth: 2,
        pointRadius: 2,
        tension: 0.3,
        fill: true,
      }
    ]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },          // 커스텀 범례 사용
      tooltip: { mode: 'index', intersect: false }
    },
    scales: {
      x: { grid: { display: false }, ticks: { maxRotation: 45 } },
      y: {
        ticks: {
          callback: (v) => currency.symbol + (currency.code === 'KRW'
            ? Math.round(v as number).toLocaleString()
            : (v as number).toFixed(2))
        },
        grid: { color: 'rgba(128,128,128,0.1)' }
      }
    }
  }
}
```

## 월 레이블 생성

```typescript
export function getMonthLabels(months: number): string[] {
  const labels: string[] = [];
  const now = new Date(2026, 2, 1); // 2026-03
  for (let i = months; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    labels.push(d.toLocaleDateString('ko-KR', { month: 'short', year: '2-digit' }));
  }
  return labels;
}
```

## 가격 히스토리 시뮬레이션 (`src/lib/priceHistory.ts`)

실제 DB 연동 전까지 사용하는 결정적(deterministic) 시뮬레이션.
동일 입력에 항상 동일 출력 → 새로고침해도 차트가 흔들리지 않음.

```typescript
export function genHistory(modelId: string, months: number): number[] {
  const model = MODELS.find(m => m.id === modelId);
  if (!model) return [];

  // seed: 모델 ID 기반 결정적 노이즈
  const seed = modelId.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const data: number[] = [];
  let current = model.inputUSD * 1.8; // 과거엔 지금보다 80% 비쌌다고 가정

  for (let i = months; i >= 0; i--) {
    // 결정적 노이즈: Math.random() 사용 금지
    const noise = ((seed * (i + 7) * 13) % 23 - 11) / 100;
    current = Math.max(current * (1 + noise - 0.02), model.inputUSD * 0.7);
    data.push(parseFloat(current.toFixed(4)));
  }

  // 마지막 값은 현재 실제 가격으로 고정
  data[data.length - 1] = model.inputUSD;
  return data;
}
```

## 범례 (커스텀 HTML)

Chart.js 기본 범례 대신 커스텀 HTML 사용:

```tsx
<div className="flex gap-4 flex-wrap text-xs text-gray-500 mb-3">
  <span className="flex items-center gap-1.5">
    <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: '#185FA5' }} />
    {model1.short} 블렌디드
  </span>
  <span className="flex items-center gap-1.5">
    <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: '#D85A30' }} />
    {model2.short} 블렌디드
  </span>
</div>
```

## 기간 옵션

| 값 | 레이블 | 데이터 포인트 |
|----|--------|--------------|
| 3  | 3개월  | 4개 (현재 포함) |
| 6  | 6개월  | 7개 |
| 12 | 12개월 | 13개 |
