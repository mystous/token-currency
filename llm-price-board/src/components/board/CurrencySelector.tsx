'use client';
import { Currency } from '@/types';
import { Button } from '@/components/ui/button';

interface Props { currencies: Currency[]; selected: string; onChange: (code: string) => void; }

export function CurrencySelector({ currencies, selected, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-1.5 mb-5">
      {currencies.map(c => (
        <Button key={c.code} size="sm" onClick={() => onChange(c.code)}
          variant={selected === c.code ? 'default' : 'outline'}
          className="h-8 text-xs gap-1.5">
          <span>{c.flag}</span>
          <span>{c.code}</span>
        </Button>
      ))}
    </div>
  );
}
