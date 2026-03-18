'use client';
import { useState, useEffect, lazy, Suspense } from 'react';
import { TabBar } from '@/components/layout/TabBar';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { LangSelector } from '@/components/layout/LangSelector';
import { MethodologyModal } from '@/components/layout/MethodologyModal';
import { BoardPage } from '@/components/board/BoardPage';
import { CloudPage } from '@/components/cloud/CloudPage';
import { useFxRates } from '@/hooks/useFxRates';
import { useLLMPrices } from '@/hooks/useLLMPrices';
import { I18nContext, dicts, LocaleCode } from '@/lib/i18n';
import { UnitMode, SortMode } from '@/types';

const TrendPage = lazy(() => import('@/components/trend/TrendPage').then(m => ({ default: m.TrendPage })));
const ComparePage = lazy(() => import('@/components/compare/ComparePage').then(m => ({ default: m.ComparePage })));

type Tab = 'board' | 'list' | 'trend' | 'compare';

export default function Home() {
  const [tab, setTab] = useState<Tab>('board');
  const [unit, setUnit] = useState<UnitMode>('1m');
  const [sort, setSort] = useState<SortMode>('blend');
  const [currency, setCurrency] = useState('KRW');
  const [locale, setLocale] = useState<LocaleCode>('ko');
  const [showMethodology, setShowMethodology] = useState(false);
  const { currencies, isLoading: fxLoading, isLive } = useFxRates();
  const { models, cloudPrices, cloudMeta, changes, source, updatedAt } = useLLMPrices();
  const shared = { unit, currency, currencies };

  useEffect(() => {
    const saved = localStorage.getItem('locale') as LocaleCode | null;
    if (saved && dicts[saved]) setLocale(saved);
  }, []);
  const onLocaleChange = (code: LocaleCode) => { setLocale(code); localStorage.setItem('locale', code); };
  const t = dicts[locale] ?? dicts.ko;
  useEffect(() => { document.title = t.title; }, [t.title]);

  return (
    <I18nContext.Provider value={t}>
      <div className="min-h-screen flex flex-col">
        {/* 헤더 */}
        <header className="sticky top-0 z-40 backdrop-blur-xl" style={{ background: 'color-mix(in srgb, var(--bg) 85%, transparent)', borderBottom: '1px solid var(--border)' }}>
          <div className="max-w-5xl mx-auto px-5 h-12 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h1 className="text-[14px] font-extrabold tracking-tight">{t.title}</h1>
              {isLive && (
                <span className="flex items-center gap-1.5 text-[10px] font-semibold" style={{ color: 'var(--green)' }}>
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" style={{ background: 'var(--green)' }} />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ background: 'var(--green)' }} />
                  </span>
                  Live
                </span>
              )}
            </div>
            <div className="flex items-center gap-0.5">
              <button onClick={() => setShowMethodology(true)}
                className="w-7 h-7 flex items-center justify-center rounded-md text-[11px] transition-colors"
                style={{ color: 'var(--text-muted)' }}>?</button>
              <LangSelector locale={locale} onChange={onLocaleChange} />
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* 본문 */}
        <main className="flex-1 max-w-5xl w-full mx-auto px-5 py-6">
          <TabBar active={tab} onChange={setTab} />
          {tab === 'board' && (
            <BoardPage {...shared} models={models} cloudPrices={cloudPrices} sort={sort}
              onSortChange={setSort} onUnitChange={setUnit} onCurrencyChange={setCurrency} />
          )}
          {tab === 'list' && <CloudPage {...shared} models={models} cloudPrices={cloudPrices} cloudMeta={cloudMeta} />}
          {tab === 'trend' && <Suspense fallback={<Loader />}><TrendPage {...shared} models={models} /></Suspense>}
          {tab === 'compare' && <Suspense fallback={<Loader />}><ComparePage {...shared} models={models} /></Suspense>}
        </main>

        {/* 푸터 */}
        <footer className="mt-auto" style={{ borderTop: '1px solid var(--border)' }}>
          <div className="max-w-5xl mx-auto px-5 py-3 flex justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}>
            <div className="flex gap-3">
              <span>via <a href="https://openrouter.ai" target="_blank" className="underline decoration-dotted">OpenRouter</a></span>
              {updatedAt && <span>{new Date(updatedAt).toLocaleTimeString()}</span>}
            </div>
            <a href="/admin" className="hover:underline">Admin</a>
          </div>
        </footer>

        <MethodologyModal open={showMethodology} onClose={() => setShowMethodology(false)} source={source} updatedAt={updatedAt} />
      </div>
    </I18nContext.Provider>
  );
}

function Loader() {
  return <div className="py-20 text-center text-sm" style={{ color: 'var(--text-muted)' }}>Loading...</div>;
}
