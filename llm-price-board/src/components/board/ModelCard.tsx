import { LLMModel, Currency, UnitMode, CloudPrice } from '@/types';
import { formatPrice } from '@/lib/formatters';
import { useT } from '@/lib/i18n';
import { getProviderIcon } from '@/lib/providerIcons';

const BADGE_S: Record<string, string> = {
  frontier: 'bg-violet-500/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
  reasoning: 'bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
  value: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  fast: 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  open: 'bg-green-500/10 text-green-600 dark:bg-green-500/15 dark:text-green-400',
};

interface Props { model: LLMModel; currency: Currency; unit: UnitMode; endpoints: CloudPrice[]; }

export function ModelCard({ model: m, currency, unit, endpoints }: Props) {
  const t = useT();
  const badgeLabel: Record<string, string> = { frontier: t.frontier, reasoning: t.reasoning, value: t.value, fast: t.fast, open: t.open };

  const sorted = [...endpoints].sort((a, b) =>
    (a.inputUSD * 0.75 + a.outputUSD * 0.25) - (b.inputUSD * 0.75 + b.outputUSD * 0.25)
  );
  const blends = sorted.map(ep => ep.inputUSD * 0.75 + ep.outputUSD * 0.25);
  const minBlend = blends[0] ?? 0;
  const maxBlend = Math.max(...blends, 0.01);

  return (
    <div className={`card overflow-hidden ${sorted.length === 0 ? 'opacity-30' : ''}`}>
      {/* 헤더 */}
      <div className="px-4 pt-3.5 pb-2.5 flex justify-between items-start gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {getProviderIcon(m.provider) ? (
            <img src={getProviderIcon(m.provider)!} alt={m.provider} width={22} height={22}
              className="rounded-md shrink-0 shadow-sm" />
          ) : (
            <div className="w-[22px] h-[22px] rounded-md bg-gray-200 dark:bg-gray-700 shrink-0" />
          )}
          <div className="min-w-0">
            <div className="text-[13px] sm:text-sm font-bold truncate">{m.name}</div>
            <div className="text-[10px] text-gray-400 mt-0.5">{m.provider} · {m.ctx}</div>
          </div>
        </div>
        <span className={`badge shrink-0 ${BADGE_S[m.badge]}`}>{badgeLabel[m.badge]}</span>
      </div>

      {/* 프로바이더별 가격 비교 */}
      {sorted.length === 0 ? (
        <div className="px-4 pb-4 text-gray-400 text-center text-[10px] py-4">No pricing data</div>
      ) : (
        <div className="px-3 pb-3">
          {sorted.map((ep, i) => {
            const blend = blends[i];
            const isBest = blend <= minBlend * 1.01;
            const inputW = Math.max((ep.inputUSD * 0.75 / maxBlend) * 100, 1);
            const outputW = Math.max((ep.outputUSD * 0.25 / maxBlend) * 100, 1);

            return (
              <div key={i} className={`rounded-lg px-2.5 py-[6px] mb-[3px] transition-colors ${isBest ? 'best-row' : 'hover:bg-black/[0.02] dark:hover:bg-white/[0.02]'}`}>
                <div className="flex items-center justify-between mb-[3px]">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {getProviderIcon(ep.provider) && (
                      <img src={getProviderIcon(ep.provider)!} alt="" width={12} height={12} className="rounded-sm shrink-0 opacity-80" />
                    )}
                    <span className="text-[10px] sm:text-[11px] font-medium truncate">{ep.provider}</span>
                    {ep.tier !== 'Standard' && (
                      <span className="text-[9px] px-1 py-[1px] rounded bg-black/5 dark:bg-white/5 text-gray-400">{ep.tier}</span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1.5 shrink-0 ml-2">
                    <span className="price-sub">{formatPrice(ep.inputUSD, currency, unit)}</span>
                    <span className="text-gray-300 dark:text-gray-600 text-[8px]">/</span>
                    <span className="price-sub">{formatPrice(ep.outputUSD, currency, unit)}</span>
                    <span className={`price-main ml-1 ${isBest ? 'text-emerald-600 dark:text-emerald-400' : ''}`}>
                      {formatPrice(blend, currency, unit)}
                    </span>
                  </div>
                </div>
                {/* 그래디언트 바 */}
                <div className="flex h-[4px] rounded-full overflow-hidden" style={{ background: 'var(--bg-subtle)' }}>
                  <div className="bar-input transition-all duration-700 ease-out" style={{ width: `${inputW}%` }} />
                  <div className="bar-output transition-all duration-700 ease-out" style={{ width: `${outputW}%` }} />
                </div>
              </div>
            );
          })}
          {/* 범례 */}
          <div className="flex gap-3 px-2.5 pt-1 text-[8px] text-gray-400">
            <span className="flex items-center gap-1"><span className="w-2 h-[3px] rounded-sm bar-input inline-block" />Input ×0.75</span>
            <span className="flex items-center gap-1"><span className="w-2 h-[3px] rounded-sm bar-output inline-block" />Output ×0.25</span>
            {sorted.length > 1 && <span className="ml-auto text-emerald-500">★ Best</span>}
          </div>
        </div>
      )}
    </div>
  );
}
