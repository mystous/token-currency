# 컴포넌트: TrendPage, ComparePage

Cloud/TrendChart 코드는 [cloud-trend-compare-components.md](./cloud-trend-compare-components.md) 참조.
CompareCards/RadarChart 명세는 [compare-components.md](./compare-components.md) 참조.

## TrendPage (`src/components/trend/TrendPage.tsx`)

```tsx
'use client';
import { useState } from 'react';
import { MODELS } from '@/lib/models';
import { TrendChart } from './TrendChart';
import { SharedProps } from '@/types';

const COLORS = { m1: '#185FA5', m2: '#D85A30' };

export function TrendPage({ currency, unit, currencies }: SharedProps) {
  const [m1, setM1] = useState('gpt4o');
  const [m2, setM2] = useState('sonnet46');
  const [months, setMonths] = useState(6);
  const cur = currencies.find(c => c.code === currency)!;
  const model1 = MODELS.find(m => m.id === m1);
  const model2 = MODELS.find(m => m.id === m2);

  return (
    <div>
      <div className="flex gap-2 flex-wrap mb-3">
        {[
          { value: m1, onChange: setM1 },
          { value: m2, onChange: setM2 },
        ].map((s, i) => (
          <select key={i} value={s.value} onChange={e => s.onChange(e.target.value)}
            className="text-sm px-2.5 py-1.5 border border-gray-200 rounded-lg">
            {MODELS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        ))}
        <select value={months} onChange={e => setMonths(parseInt(e.target.value))}
          className="text-sm px-2.5 py-1.5 border border-gray-200 rounded-lg">
          <option value={3}>3개월</option>
          <option value={6}>6개월</option>
          <option value={12}>12개월</option>
        </select>
      </div>

      {/* 커스텀 범례 */}
      <div className="flex gap-4 text-xs text-gray-500 mb-3">
        {[{model: model1, color: COLORS.m1}, {model: model2, color: COLORS.m2}].map(({model, color}) => (
          model && (
            <span key={model.id} className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm" style={{ background: color }} />
              {model.short} 블렌디드
            </span>
          )
        ))}
      </div>

      <div className="relative w-full h-[280px]">
        <TrendChart model1Id={m1} model2Id={m2} months={months} currency={cur} unit={unit} />
      </div>
      <p className="text-xs text-gray-400 mt-2">
        ※ 과거 데이터는 시뮬레이션 기반 추정치 · 단위: {cur.symbol} / 1M 토큰
      </p>
    </div>
  );
}
```

## ComparePage (`src/components/compare/ComparePage.tsx`)

```tsx
'use client';
import { useState } from 'react';
import { MODELS } from '@/lib/models';
import { CompareCards } from './CompareCards';
import { RadarChart } from './RadarChart';
import { SharedProps } from '@/types';

export function ComparePage({ currency, unit, currencies }: SharedProps) {
  const [idA, setIdA] = useState('gpt4o');
  const [idB, setIdB] = useState('sonnet46');
  const cur = currencies.find(c => c.code === currency)!;
  const opts = MODELS.map(m => <option key={m.id} value={m.id}>{m.name}</option>);

  return (
    <div>
      <div className="flex gap-2 mb-5 flex-wrap">
        <select value={idA} onChange={e => setIdA(e.target.value)}
          className="flex-1 min-w-[140px] text-sm px-2.5 py-1.5 border border-gray-200 rounded-lg">
          {opts}
        </select>
        <select value={idB} onChange={e => setIdB(e.target.value)}
          className="flex-1 min-w-[140px] text-sm px-2.5 py-1.5 border border-gray-200 rounded-lg">
          {opts}
        </select>
      </div>
      <CompareCards modelAId={idA} modelBId={idB} currency={cur} unit={unit} />
      <div className="relative w-full h-[220px] mt-4">
        <RadarChart modelAId={idA} modelBId={idB} />
      </div>
    </div>
  );
}
```
