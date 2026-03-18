'use client';
import { useState } from 'react';
import { formatPrice } from '@/lib/formatters';
import { SharedProps, LLMModel, CloudPrice } from '@/types';
import { useT } from '@/lib/i18n';
import { getProviderIcon } from '@/lib/providerIcons';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface Props extends SharedProps {
  models: LLMModel[];
  cloudPrices: CloudPrice[];
  cloudMeta?: { lastScraped: string | null; totalEntries: number };
}

export function CloudPage({ currency, unit, currencies, models, cloudPrices, cloudMeta }: Props) {
  const t = useT();
  const [sortBy, setSortBy] = useState<'blend' | 'input' | 'output' | 'model'>('blend');
  const cur = currencies.find(c => c.code === currency)!;

  if (cloudPrices.length === 0) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        <p className="text-sm mb-2">No pricing data available</p>
        <a href="/admin" className="text-sm text-primary underline">Admin Panel →</a>
      </div>
    );
  }

  const rows = cloudPrices.map(cp => {
    const model = models.find(m => m.id === cp.modelId);
    const blend = cp.inputUSD * 0.75 + cp.outputUSD * 0.25;
    return { ...cp, modelName: model?.name ?? cp.modelId, modelShort: model?.short ?? cp.modelId, modelProvider: model?.provider ?? '', blend };
  });

  // 각 모델의 최저 블렌디드
  const minByModel: Record<string, number> = {};
  rows.forEach(r => {
    if (!minByModel[r.modelId] || r.blend < minByModel[r.modelId]) minByModel[r.modelId] = r.blend;
  });

  const sorted = [...rows].sort((a, b) => {
    if (sortBy === 'input') return a.inputUSD - b.inputUSD;
    if (sortBy === 'output') return a.outputUSD - b.outputUSD;
    if (sortBy === 'model') return a.modelName.localeCompare(b.modelName);
    return a.blend - b.blend;
  });

  const SortBtn = ({ col, label }: { col: typeof sortBy; label: string }) => (
    <button onClick={() => setSortBy(col)}
      className={`text-left ${sortBy === col ? 'text-foreground' : 'text-muted-foreground'}`}>
      {label} {sortBy === col && '↓'}
    </button>
  );

  return (
    <div>
      {cloudMeta && (
        <div className="flex items-center gap-3 mb-4 text-xs text-muted-foreground">
          <span>{cloudPrices.length} endpoints</span>
          {cloudMeta.lastScraped && <span>· Last updated: {new Date(cloudMeta.lastScraped).toLocaleDateString()}</span>}
          <a href="/admin" className="ml-auto text-primary hover:underline">Manage →</a>
        </div>
      )}

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead><SortBtn col="model" label={t.model} /></TableHead>
              <TableHead>{t.provider}</TableHead>
              <TableHead className="text-right"><SortBtn col="input" label={t.input} /></TableHead>
              <TableHead className="text-right"><SortBtn col="output" label={t.output} /></TableHead>
              <TableHead className="text-right"><SortBtn col="blend" label={t.blended} /></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((r, i) => {
              const isBest = r.blend <= minByModel[r.modelId] * 1.01;
              return (
                <TableRow key={i} className={isBest ? 'bg-emerald-50/50 dark:bg-emerald-950/10' : ''}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getProviderIcon(r.modelProvider) && (
                        <img src={getProviderIcon(r.modelProvider)!} alt="" width={16} height={16} className="rounded-sm" />
                      )}
                      <span className="font-medium text-sm">{r.modelShort}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      {getProviderIcon(r.provider) && (
                        <img src={getProviderIcon(r.provider)!} alt="" width={13} height={13} className="rounded-sm" />
                      )}
                      <span className="text-xs">{r.provider}</span>
                      {r.tier !== 'Standard' && <Badge variant="outline" className="text-[9px] px-1 py-0 h-4">{r.tier}</Badge>}
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {formatPrice(r.inputUSD, cur, unit)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {formatPrice(r.outputUSD, cur, unit)}
                  </TableCell>
                  <TableCell className={`text-right tabular-nums font-semibold ${isBest ? 'text-emerald-600 dark:text-emerald-400' : ''}`}>
                    {formatPrice(r.blend, cur, unit)}
                    {isBest && ' ★'}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
