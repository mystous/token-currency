'use client';
import { useState } from 'react';
import { getBlend } from '@/lib/models';
import { Currency, UnitMode, LLMModel } from '@/types';
import { useT } from '@/lib/i18n';
import { getProviderIcon } from '@/lib/providerIcons';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Props { currency: Currency; unit: UnitMode; models: LLMModel[]; }

export function CostCalculator({ currency, unit, models }: Props) {
  const t = useT();
  const [inputTokens, setInputTokens] = useState(10_000);
  const [outputTokens, setOutputTokens] = useState(2_000);
  const [callsPerMonth, setCallsPerMonth] = useState(1_000);
  const top6 = models.filter(m => m.isLive && m.inputUSD > 0)
    .sort((a, b) => getBlend(a) - getBlend(b)).slice(0, 6);

  return (
    <Card className="mt-6">
      <CardHeader className="pb-4">
        <CardTitle className="text-sm">{t.costCalc}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-3 flex-wrap mb-5">
          {[
            { label: t.inputTokens, value: inputTokens, setter: setInputTokens },
            { label: t.outputTokens, value: outputTokens, setter: setOutputTokens },
            { label: t.callsMonth, value: callsPerMonth, setter: setCallsPerMonth },
          ].map(f => (
            <div key={f.label} className="space-y-1.5">
              <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">{f.label}</label>
              <input type="number" value={f.value} onChange={e => f.setter(parseInt(e.target.value) || 0)}
                className="w-32 text-sm px-3 py-2 rounded-md border bg-background font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {top6.map((m, i) => {
            const cost = (m.inputUSD * inputTokens + m.outputUSD * outputTokens) / 1e6 * callsPerMonth;
            const local = cost * currency.rate;
            const str = currency.code === 'KRW'
              ? currency.symbol + Math.round(local).toLocaleString('ko-KR')
              : currency.symbol + local.toFixed(2);
            return (
              <div key={m.id} className={`rounded-lg p-3 text-center ${i === 0 ? 'bg-emerald-50 dark:bg-emerald-950/30 ring-1 ring-emerald-200 dark:ring-emerald-800' : 'bg-muted'}`}>
                <div className="flex items-center justify-center gap-1 mb-1.5">
                  {getProviderIcon(m.provider) && <img src={getProviderIcon(m.provider)!} alt="" width={12} height={12} className="rounded-sm" />}
                  <span className="text-[10px] font-medium text-muted-foreground truncate">{m.short}</span>
                </div>
                <div className="text-sm font-bold tabular-nums">{str}</div>
                <div className="text-[10px] text-muted-foreground tabular-nums">${cost.toFixed(2)}{t.perMonth}</div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
