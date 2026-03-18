# 컴포넌트: 레이아웃 (`TabBar`, `TickerStrip`)

## TabBar (`src/components/layout/TabBar.tsx`)

```tsx
'use client';

type Tab = 'board' | 'cloud' | 'trend' | 'compare';

const TABS: { id: Tab; label: string }[] = [
  { id: 'board',   label: '토큰 가격판' },
  { id: 'cloud',   label: '클라우드 비교' },
  { id: 'trend',   label: '가격 트렌드' },
  { id: 'compare', label: '모델 비교' },
];

interface Props {
  active: Tab;
  onChange: (tab: Tab) => void;
}

export function TabBar({ active, onChange }: Props) {
  return (
    <div className="flex border-b border-gray-200 mb-5 gap-0">
      {TABS.map(t => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={[
            'px-4 py-2 text-sm border-b-2 -mb-px transition-colors',
            active === t.id
              ? 'border-blue-600 text-gray-900 font-medium'
              : 'border-transparent text-gray-500 hover:text-gray-700',
          ].join(' ')}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
```

## TickerStrip (`src/components/layout/TickerStrip.tsx`)

```tsx
'use client';
import { useEffect, useState } from 'react';
import { MODELS, getBlend } from '@/lib/models';
import { formatPrice } from '@/lib/formatters';
import { SharedProps } from '@/types';

interface TickChange {
  [modelId: string]: number;
}

export function TickerStrip({ unit, currency, currencies }: SharedProps) {
  const cur = currencies.find(c => c.code === currency)!;
  const [changes, setChanges] = useState<TickChange>({});

  useEffect(() => {
    const calc = () => MODELS.slice(0, 8).reduce((acc, m) => ({
      ...acc,
      // 결정적 기반 노이즈 + 소량 랜덤으로 생동감 부여
      [m.id]: ((m.id.length * 7 + 3) % 11 - 5) * 0.3 + (Math.random() * 0.2 - 0.1),
    }), {});

    setChanges(calc());
    const id = setInterval(() => setChanges(calc()), 8000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 flex gap-5 overflow-x-auto mb-5 whitespace-nowrap">
      {MODELS.slice(0, 8).map(m => {
        const chg = changes[m.id] ?? 0;
        const isUp = chg > 0;
        return (
          <div key={m.id} className="flex flex-col gap-0.5 min-w-[80px]">
            <span className="text-[11px] text-gray-400 font-medium">{m.short}</span>
            <span className="text-sm font-medium text-gray-900">
              {formatPrice(getBlend(m), cur, unit)}
            </span>
            <span className={`text-[11px] ${isUp ? 'text-teal-600' : 'text-orange-600'}`}>
              {isUp ? '▲' : '▼'}{Math.abs(chg).toFixed(1)}%
            </span>
          </div>
        );
      })}
    </div>
  );
}
```

## 페이지 루트 (`src/app/page.tsx`)

```tsx
'use client';
import { useState } from 'react';
import { TabBar } from '@/components/layout/TabBar';
import { TickerStrip } from '@/components/layout/TickerStrip';
import { FxStatusBadge } from '@/components/layout/FxStatusBadge';
import { BoardPage } from '@/components/board/BoardPage';
import { CloudPage } from '@/components/cloud/CloudPage';
import { TrendPage } from '@/components/trend/TrendPage';
import { ComparePage } from '@/components/compare/ComparePage';
import { useFxRates } from '@/hooks/useFxRates';
import { UnitMode, SortMode } from '@/types';

type Tab = 'board' | 'cloud' | 'trend' | 'compare';

export default function Home() {
  const [tab, setTab]           = useState<Tab>('board');
  const [unit, setUnit]         = useState<UnitMode>('1m');
  const [sort, setSort]         = useState<SortMode>('blend');
  const [currency, setCurrency] = useState('KRW');

  const { currencies, isLoading, isLive, isFallback } = useFxRates();
  const shared = { unit, currency, currencies };

  return (
    <main className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h1 className="text-xl font-medium text-gray-900">LLM 토큰 환율 보드</h1>
        <FxStatusBadge isLoading={isLoading} isLive={isLive} isFallback={isFallback} />
      </div>

      <TickerStrip {...shared} />
      <TabBar active={tab} onChange={setTab} />

      {tab === 'board'   && (
        <BoardPage
          {...shared}
          sort={sort}
          onSortChange={setSort}
          onUnitChange={setUnit}
          onCurrencyChange={setCurrency}
        />
      )}
      {tab === 'cloud'   && <CloudPage   {...shared} />}
      {tab === 'trend'   && <TrendPage   {...shared} />}
      {tab === 'compare' && <ComparePage {...shared} />}
    </main>
  );
}
```
