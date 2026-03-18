'use client';
import { useState, useEffect, useRef } from 'react';
import { getBlend } from '@/lib/models';
import { formatPrice } from '@/lib/formatters';
import { SharedProps, LLMModel } from '@/types';
import { useT } from '@/lib/i18n';
import { getProviderIcon } from '@/lib/providerIcons';

// 컨텍스트 K값을 읽기 쉬운 문자열로
const fmtCtx = (ctxN: number) => ctxN >= 1000 ? `${(ctxN / 1000).toFixed(0)}M` : `${ctxN}K`;

// 로그 스케일 정규화 (64K vs 1M 같은 극단적 차이를 완화)
const logNorm = (v: number, min: number, max: number) => {
  if (max <= min || v <= 0) return 0;
  const logV = Math.log(v);
  const logMin = Math.log(Math.max(min, 1));
  const logMax = Math.log(max);
  return logMax <= logMin ? 50 : Math.round(((logV - logMin) / (logMax - logMin)) * 100);
};

// 선형 정규화 (가격용 — 낮을수록 좋으므로 역수)
const linearInv = (v: number, max: number) =>
  max > 0 ? Math.round((1 - v / max) * 100) : 0;

interface Props extends SharedProps { models: LLMModel[]; }

export function ComparePage({ currency, unit, currencies, models }: Props) {
  const t = useT();
  const liveModels = models.filter(m => m.isLive);
  const [idA, setIdA] = useState(liveModels[0]?.id ?? '');
  const [idB, setIdB] = useState(liveModels[1]?.id ?? '');
  const cur = currencies.find(c => c.code === currency)!;
  const a = liveModels.find(m => m.id === idA) ?? liveModels[0];
  const b = liveModels.find(m => m.id === idB) ?? liveModels[1];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<any>(null);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
    const obs = new MutationObserver(() => setIsDark(document.documentElement.classList.contains('dark')));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  if (!a || !b) return <div className="text-center py-16 text-gray-400">Not enough live models to compare</div>;

  const rows = [
    { key: `${t.input} /1M`, vA: a.inputUSD, vB: b.inputUSD, lower: true, price: true, fmt: false },
    { key: `${t.output} /1M`, vA: a.outputUSD, vB: b.outputUSD, lower: true, price: true, fmt: false },
    { key: t.blended, vA: getBlend(a), vB: getBlend(b), lower: true, price: true, fmt: false },
    { key: t.ctxK, vA: a.ctxN, vB: b.ctxN, lower: false, price: false, fmt: true },
  ];
  const aW = rows.filter(r => r.lower ? r.vA < r.vB : r.vA > r.vB).length;
  const bW = rows.filter(r => r.lower ? r.vB < r.vA : r.vB > r.vA).length;

  useEffect(() => {
    if (!a || !b) return;
    let cancelled = false;
    import('chart.js/auto').then(({ default: Chart }) => {
      if (cancelled || !canvasRef.current) return;
      chartRef.current?.destroy();

      // 두 모델 간 상대 비교 (더 좋은 쪽이 100, 나머지는 비율)
      const higherBetter = (v: number, o: number) => {
        const mx = Math.max(v, o);
        return mx > 0 ? Math.round(v / mx * 100) : 50;
      };
      const lowerBetter = (v: number, o: number) => {
        const mn = Math.min(v, o);
        return v > 0 ? Math.round(mn / v * 100) : 50;
      };

      const n = (m: LLMModel, other: LLMModel) => [
        higherBetter(m.ctxN, other.ctxN),              // 컨텍스트: 클수록 좋음
        lowerBetter(m.inputUSD, other.inputUSD),       // 입력: 낮을수록 좋음
        lowerBetter(m.outputUSD, other.outputUSD),     // 출력: 낮을수록 좋음
        lowerBetter(getBlend(m), getBlend(other)),     // 블렌디드: 낮을수록 좋음
      ];

      const gc = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(128,128,128,0.15)';
      const lc = isDark ? '#9ca3af' : '#374151';

      chartRef.current = new Chart(canvasRef.current, {
        type: 'radar', data: {
          labels: [t.rCtx, t.rLowIn, t.rLowOut, t.blended],
          datasets: [
            { label: a.short, data: n(a, b), borderColor: '#185FA5', backgroundColor: '#185FA533', borderWidth: 2, pointRadius: 3 },
            { label: b.short, data: n(b, a), borderColor: '#D85A30', backgroundColor: '#D85A3033', borderWidth: 2, pointRadius: 3 },
          ],
        }, options: { responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom' as const, labels: { font: { size: 11 }, color: lc, boxWidth: 12 } } },
          scales: { r: { min: 0, max: 100, ticks: { stepSize: 25, backdropColor: 'transparent', font: { size: 10 }, color: lc }, grid: { color: gc }, pointLabels: { font: { size: 11 }, color: lc } } },
        },
      });
    });
    return () => { cancelled = true; chartRef.current?.destroy(); };
  }, [a, b, liveModels, isDark, t]);

  const vc = (w: boolean, l: boolean) => w ? 'text-teal-600 dark:text-teal-400 font-medium' : l ? 'text-orange-600 dark:text-orange-400' : '';
  const fv = (v: number, isPrice: boolean, isCtx: boolean) =>
    isPrice ? formatPrice(v, cur, unit) : isCtx ? fmtCtx(v) : String(v);

  return (
    <div>
      <div className="flex gap-2 mb-4 sm:mb-5 flex-wrap">
        {[{ v: idA, s: setIdA }, { v: idB, s: setIdB }].map(({ v, s }, i) => (
          <select key={i} value={v} onChange={e => s(e.target.value)}
            className="flex-1 min-w-[120px] text-xs sm:text-sm px-2.5 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900">
            {liveModels.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        {[{ m: a, w: aW, o: bW }, { m: b, w: bW, o: aW }].map(({ m, w, o }) => (
          <div key={m.id} className={`bg-white dark:bg-gray-900 rounded-xl p-3 sm:p-4 ${w > o ? 'border-[1.5px] border-teal-500' : 'border border-gray-200 dark:border-gray-700'}`}>
            <div className="flex items-center gap-1.5 mb-1">
              {getProviderIcon(m.provider) && (
                <img src={getProviderIcon(m.provider)!} alt="" width={16} height={16} className="rounded shrink-0" />
              )}
              <span className="text-xs sm:text-sm font-medium">{m.name}</span>
            </div>
            <div className="text-[10px] text-gray-400 mb-2">{m.provider} · {m.ctx}</div>
            {rows.map(r => {
              const v = m === a ? r.vA : r.vB, oV = m === a ? r.vB : r.vA;
              return (
                <div key={r.key} className="flex justify-between py-0.5 sm:py-1 border-b border-gray-50 dark:border-gray-800 last:border-0">
                  <span className="text-[10px] sm:text-[11px] text-gray-400">{r.key}</span>
                  <span className={`text-[10px] sm:text-xs ${vc(r.lower ? v < oV : v > oV, r.lower ? v > oV : v < oV)}`}>
                    {fv(v, r.price, r.fmt)}
                  </span>
                </div>
              );
            })}
            <div className={`mt-2 text-[10px] sm:text-xs ${w > o ? 'text-teal-600 dark:text-teal-400' : 'text-gray-400'}`}>
              {w}{t.winsIn} {w > o ? '👑' : ''}
            </div>
          </div>
        ))}
      </div>
      <div className="relative w-full h-[220px] sm:h-[260px]"><canvas ref={canvasRef} /></div>
    </div>
  );
}
