'use client';
import { getBlend } from '@/lib/models';
import { formatPrice } from '@/lib/formatters';
import { SharedProps, LLMModel } from '@/types';
import { getProviderIcon } from '@/lib/providerIcons';

interface Props extends SharedProps {
  models: LLMModel[];
  changes: Record<string, number>;
}

export function TickerStrip({ unit, currency, currencies, models, changes }: Props) {
  const cur = currencies.find(c => c.code === currency)!;
  const liveModels = models.filter(m => m.isLive);
  return (
    <div className="flex gap-1 overflow-x-auto mb-4 pb-1 scrollbar-thin">
      {liveModels.slice(0, 10).map(m => {
        const chg = changes[m.id] ?? 0;
        const isUp = chg > 0;
        const isZero = Math.abs(chg) < 0.01;
        return (
          <div key={m.id} className="card flex-shrink-0 px-3 py-2 min-w-[100px] sm:min-w-[110px]">
            <div className="flex items-center gap-1">
              {getProviderIcon(m.provider) && (
                <img src={getProviderIcon(m.provider)!} alt="" width={12} height={12} className="rounded shrink-0" />
              )}
              <span className="text-[10px] sm:text-[11px] text-gray-400 dark:text-gray-500 font-medium truncate">{m.short}</span>
            </div>
            <div className="text-xs sm:text-sm font-bold tabular-nums mt-0.5">{formatPrice(getBlend(m), cur, unit)}</div>
            <div className={`text-[9px] sm:text-[10px] tabular-nums mt-0.5 font-medium ${isZero ? 'text-gray-300 dark:text-gray-600' : isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
              {isZero ? '—' : isUp ? `+${chg.toFixed(1)}%` : `${chg.toFixed(1)}%`}
            </div>
          </div>
        );
      })}
    </div>
  );
}
