# 컴포넌트: Board 탭 — CostCalculator, BoardPage

ModelCard, ModelGrid, CurrencySelector는 [board-components.md](./board-components.md) 참조.

## CostCalculator (`src/components/board/CostCalculator.tsx`)

```tsx
'use client';
import { useState } from 'react';
import { MODELS, getBlend, calcAdvancedCost } from '@/lib/models';
import { Currency, UnitMode } from '@/types';

interface Props {
  currency: Currency;
  unit: UnitMode;
}

export function CostCalculator({ currency, unit }: Props) {
  const [inputTokens,  setInputTokens]  = useState(10_000);
  const [outputTokens, setOutputTokens] = useState(2_000);
  const [callsPerMonth, setCallsPerMonth] = useState(1_000);

  // 고급 옵션
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [cacheHitRate, setCacheHitRate] = useState(0);
  const [reasoningMul, setReasoningMul] = useState(1.5);
  const [longCtxEnabled, setLongCtxEnabled] = useState(true);

  const top6 = [...MODELS].sort((a, b) => getBlend(a) - getBlend(b)).slice(0, 6);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 mt-4">
      <div className="text-sm font-medium text-gray-700 mb-3">비용 계산기</div>

      {/* 기본 입력 */}
      <div className="flex gap-3 flex-wrap mb-4">
        {[
          { label: '입력 토큰',    value: inputTokens,   setter: setInputTokens   },
          { label: '출력 토큰',    value: outputTokens,  setter: setOutputTokens  },
          { label: '호출 횟수/월', value: callsPerMonth, setter: setCallsPerMonth },
        ].map(f => (
          <div key={f.label} className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">{f.label}</label>
            <input
              type="number"
              value={f.value}
              onChange={e => f.setter(parseInt(e.target.value) || 0)}
              className="w-32 text-sm px-2.5 py-1.5 border border-gray-200 rounded-lg"
            />
          </div>
        ))}
      </div>

      {/* 고급 옵션 토글 */}
      <button
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="text-xs text-gray-500 mb-3 hover:text-gray-700"
      >
        {showAdvanced ? '▼' : '▶'} 고급 옵션
      </button>

      {showAdvanced && (
        <div className="bg-gray-50 rounded-lg p-3 mb-4 space-y-3">
          <div className="flex items-center gap-3">
            <label className="text-xs text-gray-500 min-w-[100px]">캐시 적중률</label>
            <input type="range" min={0} max={100} value={cacheHitRate * 100}
              onChange={e => setCacheHitRate(parseInt(e.target.value) / 100)}
              className="flex-1" />
            <span className="text-xs text-gray-700 w-10 text-right">
              {Math.round(cacheHitRate * 100)}%
            </span>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-xs text-gray-500 min-w-[100px]">추론 토큰 배수</label>
            <input type="range" min={10} max={50} value={reasoningMul * 10}
              onChange={e => setReasoningMul(parseInt(e.target.value) / 10)}
              className="flex-1" />
            <span className="text-xs text-gray-700 w-10 text-right">{reasoningMul}x</span>
          </div>
          <label className="flex items-center gap-2 text-xs text-gray-500">
            <input type="checkbox" checked={longCtxEnabled}
              onChange={e => setLongCtxEnabled(e.target.checked)} />
            장문 할증 자동 적용
          </label>
        </div>
      )}

      {/* 결과 카드 */}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {top6.map(m => {
          const costUSD = calcAdvancedCost(m, {
            inputTokens, outputTokens, callsPerMonth,
            cacheHitRate, reasoningMultiplier: reasoningMul,
            enableLongCtxSurcharge: longCtxEnabled,
          });
          const costLocal = costUSD * currency.rate;
          const localStr = currency.code === 'KRW'
            ? currency.symbol + Math.round(costLocal).toLocaleString('ko-KR')
            : currency.symbol + costLocal.toFixed(2);
          return (
            <div key={m.id} className="bg-gray-50 rounded-lg p-2">
              <div className="text-[11px] text-gray-500 truncate">{m.short}</div>
              <div className="text-sm font-medium text-gray-900 mt-0.5">{localStr}</div>
              <div className="text-[10px] text-gray-400">${costUSD.toFixed(2)}/월</div>
              {m.hasReasoning && reasoningMul > 1 && (
                <div className="text-[9px] text-orange-500 mt-0.5">⚠ 추론 {reasoningMul}x</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

## BoardPage (`src/components/board/BoardPage.tsx`)

```tsx
import { CurrencySelector } from './CurrencySelector';
import { ModelGrid } from './ModelGrid';
import { CostCalculator } from './CostCalculator';
import { SharedProps, SortMode, UnitMode } from '@/types';

interface Props extends SharedProps {
  sort: SortMode;
  onSortChange: (s: SortMode) => void;
  onUnitChange: (u: UnitMode) => void;
  onCurrencyChange: (code: string) => void;
}

export function BoardPage({ unit, currency, currencies, sort, onSortChange, onUnitChange, onCurrencyChange }: Props) {
  const cur = currencies.find(c => c.code === currency)!;

  return (
    <div>
      {/* 컨트롤 바 */}
      <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
        <div className="flex border border-gray-200 rounded-lg overflow-hidden">
          {(['1m', '1k', '1'] as UnitMode[]).map(u => (
            <button
              key={u}
              onClick={() => onUnitChange(u)}
              className={`px-3 py-1.5 text-xs ${unit === u ? 'bg-gray-100 text-gray-900 font-medium' : 'text-gray-500'}`}
            >
              {u === '1m' ? '1M' : u === '1k' ? '1K' : '1'} tok
            </button>
          ))}
        </div>
        <select
          value={sort}
          onChange={e => onSortChange(e.target.value as SortMode)}
          className="text-xs px-2.5 py-1.5 border border-gray-200 rounded-lg"
        >
          <option value="blend">블렌디드 순</option>
          <option value="input">입력가 순</option>
          <option value="output">출력가 순</option>
          <option value="efficiency">효율 순</option>
        </select>
      </div>

      <CurrencySelector currencies={currencies} selected={currency} onChange={onCurrencyChange} />
      <p className="text-xs text-gray-400 mb-3">모델별 토큰 가격</p>
      <ModelGrid currency={cur} unit={unit} sort={sort} />
      <CostCalculator currency={cur} unit={unit} />
    </div>
  );
}
```
