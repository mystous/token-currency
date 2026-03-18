# 컴포넌트: Cloud / Trend 탭

Compare 탭 컴포넌트는 [compare-components.md](./compare-components.md) 참조.

---

## CloudTable (`src/components/cloud/CloudTable.tsx`)

```tsx
import { CLOUD_PRICES } from '@/lib/cloudPrices';
import { MODELS } from '@/lib/models';
import { formatPrice } from '@/lib/formatters';
import { Currency, UnitMode } from '@/types';

interface Props {
  currency: Currency;
  unit: UnitMode;
  filterModelId: string; // 'all' | modelId
}

const CLOUD_BADGE = {
  aws:       'bg-amber-100 text-amber-800',
  azure:     'bg-blue-100 text-blue-800',
  gcp:       'bg-green-100 text-green-800',
  direct:    'bg-purple-100 text-purple-800',
  together:  'bg-orange-100 text-orange-800',
  fireworks: 'bg-red-100 text-red-800',
  deepinfra: 'bg-cyan-100 text-cyan-800',
} as const;

export function CloudTable({ currency, unit, filterModelId }: Props) {
  const rows = filterModelId === 'all'
    ? CLOUD_PRICES
    : CLOUD_PRICES.filter(r => r.modelId === filterModelId);

  // 동일 modelId 중 최저 블렌디드 계산
  const minBlend = rows.reduce((acc, r) => {
    const b = r.inputUSD * 0.75 + r.outputUSD * 0.25;
    if (!acc[r.modelId] || b < acc[r.modelId]) acc[r.modelId] = b;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-gray-200">
            {['모델', '프로바이더', '티어', '입력/1M', '출력/1M', '블렌디드'].map(h => (
              <th key={h} className="text-left py-2 px-2.5 text-[11px] font-medium text-gray-500 whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const model = MODELS.find(m => m.id === r.modelId);
            const blend = r.inputUSD * 0.75 + r.outputUSD * 0.25;
            const isCheapest = blend <= minBlend[r.modelId] * 1.01;
            return (
              <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-2 px-2.5 whitespace-nowrap">{model?.short ?? r.modelId}</td>
                <td className="py-2 px-2.5">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${CLOUD_BADGE[r.cloudBadge]}`}>
                    {r.provider}
                  </span>
                </td>
                <td className="py-2 px-2.5 text-gray-400">{r.tier}</td>
                <td className="py-2 px-2.5 whitespace-nowrap">{formatPrice(r.inputUSD, currency, unit)}</td>
                <td className="py-2 px-2.5 whitespace-nowrap">{formatPrice(r.outputUSD, currency, unit)}</td>
                <td className={`py-2 px-2.5 whitespace-nowrap ${isCheapest ? 'text-teal-600 font-medium' : ''}`}>
                  {formatPrice(blend, currency, unit)}{isCheapest ? ' ★' : ''}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
```

## CloudPage (`src/components/cloud/CloudPage.tsx`)

```tsx
'use client';
import { useState } from 'react';
import { MODELS } from '@/lib/models';
import { CloudTable } from './CloudTable';
import { SharedProps } from '@/types';

export function CloudPage({ currency, unit, currencies }: SharedProps) {
  const [filter, setFilter] = useState('all');
  const cur = currencies.find(c => c.code === currency)!;
  return (
    <div>
      <select
        value={filter}
        onChange={e => setFilter(e.target.value)}
        className="text-sm px-2.5 py-1.5 border border-gray-200 rounded-lg mb-4 w-full max-w-xs"
      >
        <option value="all">전체 모델</option>
        {MODELS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
      </select>
      <CloudTable currency={cur} unit={unit} filterModelId={filter} />
    </div>
  );
}
```

---

## TrendChart (`src/components/trend/TrendChart.tsx`)

Chart.js Line 차트. 상세 설정은 `docs/features/03-trend.md` 참조.

```tsx
'use client';
import { useEffect, useRef } from 'react';
import { Chart } from 'chart.js/auto';
import { genHistory, getMonthLabels } from '@/lib/priceHistory';
import { Currency, UnitMode } from '@/types';

interface Props {
  model1Id: string;
  model2Id: string;
  months: number;
  currency: Currency;
  unit: UnitMode;
}

export function TrendChart({ model1Id, model2Id, months, currency, unit }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef  = useRef<Chart | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    chartRef.current?.destroy();

    const labels = getMonthLabels(months);
    const h1 = genHistory(model1Id, months).map(v => parseFloat((v * currency.rate).toFixed(2)));
    const h2 = genHistory(model2Id, months).map(v => parseFloat((v * currency.rate).toFixed(2)));

    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels,
        datasets: [
          { label: model1Id, data: h1, borderColor: '#185FA5', backgroundColor: '#185FA522', borderWidth: 2, pointRadius: 2, tension: 0.3, fill: true },
          { label: model2Id, data: h2, borderColor: '#D85A30', backgroundColor: '#D85A3022', borderWidth: 2, pointRadius: 2, tension: 0.3, fill: true },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 11 }, maxRotation: 45 } },
          y: {
            ticks: {
              font: { size: 11 },
              callback: v => currency.symbol + (currency.code === 'KRW'
                ? Math.round(v as number).toLocaleString()
                : (v as number).toFixed(2)),
            },
            grid: { color: 'rgba(128,128,128,0.1)' },
          },
        },
      },
    });
    return () => chartRef.current?.destroy();
  }, [model1Id, model2Id, months, currency, unit]);

  return <canvas ref={canvasRef} />;
}
```

→ TrendPage 코드: [trend-compare-pages.md](./trend-compare-pages.md)
