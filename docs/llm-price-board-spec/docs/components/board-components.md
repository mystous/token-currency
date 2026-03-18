# 컴포넌트: Board 탭 — ModelCard, ModelGrid, CurrencySelector

CostCalculator 및 BoardPage는 [board-calculator.md](./board-calculator.md) 참조.

## ModelCard (`src/components/board/ModelCard.tsx`)

```tsx
import { LLMModel, Currency, UnitMode } from '@/types';
import { getBlend, getEfficiency, getMaxEfficiency } from '@/lib/models';
import { formatPrice, formatUSD } from '@/lib/formatters';

interface Props {
  model: LLMModel;
  currency: Currency;
  unit: UnitMode;
}

const BADGE_STYLES = {
  frontier:  'bg-purple-100 text-purple-800',
  reasoning: 'bg-indigo-100 text-indigo-800',
  value:     'bg-teal-100 text-teal-800',
  fast:      'bg-amber-100 text-amber-700',
  open:      'bg-green-100 text-green-800',
} as const;

const BADGE_LABELS = {
  frontier:  '프론티어',
  reasoning: '추론',
  value:     '가성비',
  fast:      '빠른',
  open:      '오픈소스',
} as const;

const UNIT_LABEL = {
  '1m': '/ 1M 토큰',
  '1k': '/ 1K 토큰',
  '1':  '/ 1 토큰',
} as const;

export function ModelCard({ model: m, currency, unit }: Props) {
  const effPct = Math.round(getEfficiency(m) / getMaxEfficiency() * 100);
  const ul = UNIT_LABEL[unit];

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      {/* 헤더 */}
      <div className="flex justify-between items-start mb-3">
        <div>
          <div className="text-sm font-medium text-gray-900">{m.name}</div>
          <div className="text-[11px] text-gray-400 mt-0.5">{m.provider} · {m.ctx}</div>
        </div>
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${BADGE_STYLES[m.badge]}`}>
          {BADGE_LABELS[m.badge]}
        </span>
      </div>

      {/* 가격 행 */}
      {[
        { label: `입력 ${ul}`,      usd: m.inputUSD  },
        { label: `출력 ${ul}`,      usd: m.outputUSD },
        { label: `블렌디드 3:1 ${ul}`, usd: getBlend(m) },
      ].map(row => (
        <div key={row.label} className="flex justify-between items-center py-1 border-b border-gray-100 last:border-0">
          <span className="text-xs text-gray-500">{row.label}</span>
          <div className="text-right">
            <div className="text-sm font-medium text-gray-900">
              {formatPrice(row.usd, currency, unit)}
            </div>
            <div className="text-[10px] text-gray-400">{formatUSD(row.usd, unit)}</div>
          </div>
        </div>
      ))}

      {/* 효율 바 */}
      <div className="flex items-center gap-2 mt-2.5">
        <span className="text-[11px] text-gray-400 min-w-[56px]">성능/비용</span>
        <div className="flex-1 h-1 bg-gray-100 rounded-full">
          <div className="h-full bg-teal-500 rounded-full" style={{ width: `${effPct}%` }} />
        </div>
        <span className="text-[11px] text-gray-400 min-w-[28px] text-right">{effPct}%</span>
      </div>
    </div>
  );
}
```

## ModelGrid (`src/components/board/ModelGrid.tsx`)

```tsx
import { MODELS } from '@/lib/models';
import { getBlend, getEfficiency } from '@/lib/models';
import { ModelCard } from './ModelCard';
import { Currency, UnitMode, SortMode } from '@/types';

interface Props {
  currency: Currency;
  unit: UnitMode;
  sort: SortMode;
}

export function ModelGrid({ currency, unit, sort }: Props) {
  const sorted = [...MODELS].sort((a, b) => {
    if (sort === 'input')      return a.inputUSD  - b.inputUSD;
    if (sort === 'output')     return a.outputUSD - b.outputUSD;
    if (sort === 'efficiency') return getEfficiency(b) - getEfficiency(a);
    return getBlend(a) - getBlend(b); // 'blend' default
  });

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-2">
      {sorted.map(m => (
        <ModelCard key={m.id} model={m} currency={currency} unit={unit} />
      ))}
    </div>
  );
}
```

## CurrencySelector (`src/components/board/CurrencySelector.tsx`)

```tsx
import { Currency } from '@/types';

interface Props {
  currencies: Currency[];
  selected: string;
  onChange: (code: string) => void;
}

export function CurrencySelector({ currencies, selected, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2 mb-5">
      {currencies.map(c => (
        <button
          key={c.code}
          onClick={() => onChange(c.code)}
          className={[
            'flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs transition-colors',
            selected === c.code
              ? 'border-[1.5px] border-blue-600 bg-blue-50 text-blue-700 font-medium'
              : 'border border-gray-200 text-gray-500 hover:border-gray-300',
          ].join(' ')}
        >
          <span className="text-sm">{c.flag}</span>
          <span>{c.code}</span>
          <span className="text-[10px] text-gray-400">
            {c.code === 'USD' ? '1.000' : c.rate.toLocaleString()}
          </span>
        </button>
      ))}
    </div>
  );
}
```
