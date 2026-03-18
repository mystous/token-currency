'use client';
import { useState, useEffect, useRef } from 'react';
import { getBlend } from '@/lib/models';
import { SharedProps, LLMModel } from '@/types';
import { useT } from '@/lib/i18n';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then(r => r.json());
interface HistEntry { date: string; prices: Record<string, { blend: number }> }
interface Props extends SharedProps { models: LLMModel[]; }

const COLORS = [
  '#2563eb', '#dc2626', '#16a34a', '#9333ea', '#ea580c',
  '#0891b2', '#ca8a04', '#db2777', '#4f46e5', '#059669',
  '#d97706', '#7c3aed', '#e11d48', '#0d9488',
];

export function TrendPage({ currency, unit, currencies, models }: Props) {
  const t = useT();
  const cur = currencies.find(c => c.code === currency)!;
  const liveModels = models.filter(m => m.isLive);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<any>(null);
  const [isDark, setIsDark] = useState(false);
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());

  const { data: histData } = useSWR('/api/history', fetcher, { revalidateOnFocus: false });
  const history = (histData?.history ?? []) as HistEntry[];

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
    const obs = new MutationObserver(() => setIsDark(document.documentElement.classList.contains('dark')));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  const toggleModel = (id: string) => {
    setHiddenIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  useEffect(() => {
    if (!canvasRef.current || history.length < 2) return;
    let cancelled = false;
    import('chart.js/auto').then(({ default: Chart }) => {
      if (cancelled || !canvasRef.current) return;
      chartRef.current?.destroy();

      const labels = history.map(h => h.date.slice(5));
      const datasets = liveModels
        .filter(m => !hiddenIds.has(m.id))
        .map((m, i) => ({
          label: m.short,
          data: history.map(h => {
            const b = h.prices[m.id]?.blend;
            return b ? b * cur.rate : null;
          }),
          borderColor: COLORS[i % COLORS.length],
          backgroundColor: 'transparent',
          borderWidth: 2,
          pointRadius: 1,
          pointHoverRadius: 4,
          tension: 0.3,
          spanGaps: true,
        }));

      const gc = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(128,128,128,0.1)';
      const tc = isDark ? '#9ca3af' : '#6b7280';

      chartRef.current = new Chart(canvasRef.current, {
        type: 'line',
        data: { labels, datasets },
        options: {
          responsive: true, maintainAspectRatio: false,
          interaction: { mode: 'index' as const, intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => {
                  const v = ctx.parsed.y;
                  return `${ctx.dataset.label}: ${cur.symbol}${cur.code === 'KRW' ? Math.round(v ?? 0).toLocaleString() : (v ?? 0).toFixed(2)}`;
                },
              },
            },
          },
          scales: {
            x: { grid: { display: false }, ticks: { font: { size: 10 }, color: tc, maxRotation: 45, maxTicksLimit: 15 } },
            y: {
              ticks: { font: { size: 10 }, color: tc,
                callback: v => cur.symbol + (cur.code === 'KRW' ? Math.round(v as number).toLocaleString() : (v as number).toFixed(2)),
              },
              grid: { color: gc },
            },
          },
        },
      });
    });
    return () => { cancelled = true; chartRef.current?.destroy(); };
  }, [liveModels, history, cur, isDark, hiddenIds]);

  if (history.length < 2) {
    return (
      <div className="text-center py-16">
        <div className="text-4xl mb-4">📈</div>
        <p className="text-sm text-gray-500">Price history not yet available</p>
        <p className="text-xs text-gray-400 mt-2">가격 데이터가 2일 이상 축적되면 트렌드를 표시합니다.</p>
      </div>
    );
  }

  return (
    <div>
      {/* 차트 */}
      <div className="card p-4 mb-4">
        <div className="relative w-full h-[300px] sm:h-[380px]">
          <canvas ref={canvasRef} />
        </div>
        <p className="text-[9px] text-gray-400 mt-2">
          {t.blended} · {cur.symbol} / {t.unit1M} · {history.length}d ({history[0]?.date} ~ {history[history.length - 1]?.date})
        </p>
      </div>

      {/* 범례 (클릭으로 모델 토글) */}
      <div className="flex flex-wrap gap-1.5">
        {liveModels.map((m, i) => {
          const hidden = hiddenIds.has(m.id);
          const color = COLORS[i % COLORS.length];
          return (
            <button key={m.id} onClick={() => toggleModel(m.id)}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] sm:text-[11px] font-medium transition-all ${
                hidden
                  ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 line-through'
                  : 'text-gray-700 dark:text-gray-200'
              }`}>
              <span className="w-2.5 h-[3px] rounded-full shrink-0" style={{ backgroundColor: hidden ? '#d1d5db' : color }} />
              {m.short}
            </button>
          );
        })}
      </div>
    </div>
  );
}
