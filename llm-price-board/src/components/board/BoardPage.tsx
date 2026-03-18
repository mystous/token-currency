'use client';
import { CurrencySelector } from './CurrencySelector';
import { ModelGrid } from './ModelGrid';
import { CostCalculator } from './CostCalculator';
import { SharedProps, SortMode, UnitMode, LLMModel, CloudPrice } from '@/types';
import { useT } from '@/lib/i18n';

interface Props extends SharedProps {
  models: LLMModel[]; cloudPrices: CloudPrice[]; sort: SortMode;
  onSortChange: (s: SortMode) => void; onUnitChange: (u: UnitMode) => void; onCurrencyChange: (code: string) => void;
}

function SegmentGroup<T extends string>({ value, options, onChange }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-lg border border-border bg-muted p-0.5 gap-0.5">
      {options.map(o => (
        <button key={o.v} onClick={() => onChange(o.v)}
          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
            value === o.v
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function BoardPage({ unit, currency, currencies, models, cloudPrices, sort, onSortChange, onUnitChange, onCurrencyChange }: Props) {
  const t = useT();
  const cur = currencies.find(c => c.code === currency)!;
  return (
    <div>
      <div className="flex justify-between items-center mb-5 flex-wrap gap-3">
        <SegmentGroup value={unit} onChange={onUnitChange} options={[
          { v: '1m', label: '1M tok' }, { v: '1k', label: '1K tok' }, { v: '1', label: '1 tok' },
        ]} />
        <SegmentGroup value={sort} onChange={onSortChange} options={[
          { v: 'blend', label: t.sortBlend }, { v: 'input', label: t.sortInput }, { v: 'output', label: t.sortOutput },
        ]} />
      </div>
      <CurrencySelector currencies={currencies} selected={currency} onChange={onCurrencyChange} />
      <ModelGrid currency={cur} unit={unit} sort={sort} models={models} cloudPrices={cloudPrices} />
      <CostCalculator currency={cur} unit={unit} models={models} />
    </div>
  );
}
