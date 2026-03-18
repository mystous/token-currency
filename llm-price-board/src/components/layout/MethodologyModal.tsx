'use client';
import { useT } from '@/lib/i18n';

interface Props { open: boolean; onClose: () => void; source?: string; updatedAt?: string; }

export function MethodologyModal({ open, onClose, source, updatedAt }: Props) {
  const t = useT();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40" />
      <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl max-w-lg w-full max-h-[80vh] overflow-y-auto p-5 sm:p-6"
        onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-lg">✕</button>

        <h2 className="text-base sm:text-lg font-semibold mb-4">Price Methodology</h2>

        {/* 가격 출처 */}
        <section className="mb-5">
          <h3 className="text-sm font-medium mb-2 text-blue-600 dark:text-blue-400">Data Source</h3>
          <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 space-y-1.5">
            <p><strong>Primary:</strong> <a href="https://openrouter.ai/models" target="_blank" rel="noopener" className="underline text-blue-500">OpenRouter API</a> — 60+ providers, real-time, no markup</p>
            <p><strong>Fallback:</strong> Static data (manually curated)</p>
            <p><strong>FX Rates:</strong> <a href="https://openexchangerates.org" target="_blank" rel="noopener" className="underline text-blue-500">OpenExchangeRates</a> — 30s polling</p>
            {source && <p className="text-gray-400">Current: <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">{source}</code></p>}
            {updatedAt && <p className="text-gray-400">Updated: {new Date(updatedAt).toLocaleString()}</p>}
          </div>
        </section>

        {/* 블렌디드 산정 기준 */}
        <section className="mb-5">
          <h3 className="text-sm font-medium mb-2 text-blue-600 dark:text-blue-400">Blended Price</h3>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 text-xs sm:text-sm font-mono">
            blended = input × 0.75 + output × 0.25
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
            Reflects typical API usage pattern where input tokens (system prompt, context) dominate over output tokens.
          </p>
        </section>

        {/* 고급 비용 계산 */}
        <section className="mb-5">
          <h3 className="text-sm font-medium mb-2 text-blue-600 dark:text-blue-400">Advanced Cost Calculation</h3>
          <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 space-y-2">
            <div>
              <strong>Cache Hit Rate</strong>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2 mt-1 font-mono text-[11px]">
                effective_input = input × (1 - hitRate) + cached × hitRate
              </div>
            </div>
            <div>
              <strong>Reasoning Multiplier</strong>
              <p className="text-gray-500 dark:text-gray-400">Models with <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">hasReasoning</code> generate hidden thinking tokens billed as output. Multiply output cost by 1.0x–5.0x.</p>
            </div>
            <div>
              <strong>Long Context Surcharge</strong>
              <p className="text-gray-500 dark:text-gray-400">When input exceeds threshold (e.g., 200K/272K tokens), providers apply surcharges (e.g., 2× input, 1.5× output).</p>
            </div>
          </div>
        </section>

        {/* 정렬 기준 */}
        <section className="mb-4">
          <h3 className="text-sm font-medium mb-2 text-blue-600 dark:text-blue-400">Sort Options</h3>
          <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 space-y-1">
            <p><strong>{t.sortBlend}:</strong> input×0.75 + output×0.25 (ascending)</p>
            <p><strong>{t.sortInput}:</strong> input price per 1M tokens (ascending)</p>
            <p><strong>{t.sortOutput}:</strong> output price per 1M tokens (ascending)</p>
            <p><strong>Speed:</strong> tokens/sec generation speed (descending)</p>
          </div>
        </section>

        <section>
          <h3 className="text-sm font-medium mb-2 text-blue-600 dark:text-blue-400">Cloud Compare — Best Price (★)</h3>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
            Within each model, the provider with the lowest blended price (within 1% margin) is marked with ★.
          </p>
        </section>
      </div>
    </div>
  );
}
