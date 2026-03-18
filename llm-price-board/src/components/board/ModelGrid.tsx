'use client';
import { getBlend } from '@/lib/models';
import { formatPrice } from '@/lib/formatters';
import { useT } from '@/lib/i18n';
import { getProviderIcon } from '@/lib/providerIcons';
import { Currency, UnitMode, SortMode, LLMModel, CloudPrice } from '@/types';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface Props { currency: Currency; unit: UnitMode; sort: SortMode; models: LLMModel[]; cloudPrices: CloudPrice[]; }

const BADGE_V: Record<string, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  frontier: 'default', reasoning: 'secondary', value: 'outline', fast: 'outline', open: 'outline',
};

export function ModelGrid({ currency, unit, sort, models, cloudPrices }: Props) {
  const t = useT();
  const badgeLabel: Record<string, string> = { frontier: t.frontier, reasoning: t.reasoning, value: t.value, fast: t.fast, open: t.open };
  const getEps = (id: string) => cloudPrices.filter(cp => cp.modelId === id);
  const getBest = (id: string) => {
    const eps = getEps(id);
    return eps.length ? Math.min(...eps.map(e => e.inputUSD * 0.75 + e.outputUSD * 0.25)) : Infinity;
  };
  const sorted = [...models].filter(m => getEps(m.id).length > 0).sort((a, b) => getBest(a.id) - getBest(b.id));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {sorted.map(m => {
        const eps = getEps(m.id).sort((a, b) =>
          (a.inputUSD * 0.75 + a.outputUSD * 0.25) - (b.inputUSD * 0.75 + b.outputUSD * 0.25)
        );
        const blends = eps.map(e => e.inputUSD * 0.75 + e.outputUSD * 0.25);
        const min = blends[0];
        const max = blends[blends.length - 1] || 1;

        return (
          <Card key={m.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getProviderIcon(m.provider) ? (
                    <img src={getProviderIcon(m.provider)!} alt="" width={28} height={28} className="rounded-lg" />
                  ) : (
                    <div className="w-7 h-7 rounded-lg bg-muted" />
                  )}
                  <div>
                    <h3 className="text-sm font-semibold leading-none">{m.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{m.ctx} · {eps.length} endpoints</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={BADGE_V[m.badge] ?? 'outline'} className="mb-1">{badgeLabel[m.badge]}</Badge>
                  <p className="text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                    {formatPrice(min, currency, unit)}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="h-8 text-xs">Provider</TableHead>
                    <TableHead className="h-8 text-xs text-right">{t.input}</TableHead>
                    <TableHead className="h-8 text-xs text-right">{t.output}</TableHead>
                    <TableHead className="h-8 text-xs text-right">{t.blended}</TableHead>
                    <TableHead className="h-8 text-xs w-[100px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {eps.map((ep, i) => {
                    const blend = blends[i];
                    const isBest = blend <= min * 1.01;
                    const pct = (blend / max) * 100;

                    return (
                      <TableRow key={i} className={isBest ? 'bg-emerald-50/50 dark:bg-emerald-950/20' : ''}>
                        <TableCell className="py-2">
                          <div className="flex items-center gap-2">
                            {getProviderIcon(ep.provider) && (
                              <img src={getProviderIcon(ep.provider)!} alt="" width={14} height={14} className="rounded-sm" />
                            )}
                            <span className="text-xs font-medium">{ep.provider}</span>
                            {ep.tier !== 'Standard' && (
                              <Badge variant="outline" className="text-[9px] px-1 py-0 h-4">{ep.tier}</Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="py-2 text-right text-xs tabular-nums text-muted-foreground">
                          {formatPrice(ep.inputUSD, currency, unit)}
                        </TableCell>
                        <TableCell className="py-2 text-right text-xs tabular-nums text-muted-foreground">
                          {formatPrice(ep.outputUSD, currency, unit)}
                        </TableCell>
                        <TableCell className={`py-2 text-right text-xs font-semibold tabular-nums ${isBest ? 'text-emerald-600 dark:text-emerald-400' : ''}`}>
                          {formatPrice(blend, currency, unit)}
                        </TableCell>
                        <TableCell className="py-2">
                          <div className="h-2 rounded-full bg-muted overflow-hidden">
                            <div className={`h-full rounded-full transition-all duration-500 ${isBest ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-600'}`}
                              style={{ width: `${pct}%` }} />
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
