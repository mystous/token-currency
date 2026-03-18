import { NextResponse } from 'next/server';
import { MODELS } from '@/lib/models';
import { fetchOpenRouterPrices, mergeWithLivePrices } from '@/lib/openrouter';
import { getCurrentSlot, getSlotCache, setSlotCache, saveDailyPrices, getChangesFromDb, getCloudPricesFromDb, getCloudPricesMeta } from '@/lib/db';
import { CloudPrice } from '@/types';

export const dynamic = 'force-dynamic';

function buildAllEndpoints(models: any[]): { prices: CloudPrice[]; meta: { lastScraped: string | null; totalEntries: number } } {
  // 1. DB의 크롤링된 CSP 가격
  const dbRows = getCloudPricesFromDb();
  const dbMeta = getCloudPricesMeta();
  const cspPrices: CloudPrice[] = dbRows.map(r => ({
    modelId: r.model_id, provider: r.provider, cloudBadge: r.cloud_badge as any,
    tier: r.tier as any, inputUSD: r.input_usd, outputUSD: r.output_usd,
    region: r.region ?? undefined,
    notes: r.source_url ? `Source: ${r.source_url} | Scraped: ${new Date(r.scraped_at).toLocaleDateString()}` : undefined,
  }));

  // 2. OpenRouter 가격을 endpoint로 추가
  const orPrices: CloudPrice[] = models
    .filter(m => m.isLive && m.inputUSD > 0)
    .map(m => ({
      modelId: m.id, provider: 'OpenRouter', cloudBadge: 'direct' as any,
      tier: 'Standard' as any, inputUSD: m.inputUSD, outputUSD: m.outputUSD,
      notes: 'Source: https://openrouter.ai/models | Live API',
    }));

  // 3. 합치기 (중복 제거: 같은 모델+프로바이더+티어)
  const all = [...orPrices, ...cspPrices];
  const seen = new Set<string>();
  const deduped = all.filter(p => {
    const key = `${p.modelId}-${p.provider}-${p.tier}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return { prices: deduped, meta: { ...dbMeta, totalEntries: deduped.length } };
}

export async function GET() {
  const slot = getCurrentSlot();

  const cached = getSlotCache(slot);
  if (cached) {
    const changes = getChangesFromDb(cached.models);
    const { prices, meta } = buildAllEndpoints(cached.models);
    return NextResponse.json({
      models: cached.models, cloudPrices: prices, cloudMeta: meta, changes,
      source: `cache (${cached.source})`, slot, updatedAt: cached.createdAt,
    });
  }

  try {
    const livePrices = await fetchOpenRouterPrices();
    const matched = Object.keys(livePrices).length;
    const models = matched > 0 ? mergeWithLivePrices(livePrices) : MODELS;
    const source = matched > 0 ? `openrouter (${matched}/${MODELS.length})` : 'static';

    setSlotCache(slot, models, source);
    saveDailyPrices(models);
    const changes = getChangesFromDb(models);
    const { prices, meta } = buildAllEndpoints(models);

    return NextResponse.json({
      models, cloudPrices: prices, cloudMeta: meta, changes, source, slot, updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[/api/prices] fetch failed:', err);
    setSlotCache(slot, MODELS, 'static (error)');
    saveDailyPrices(MODELS);
    const changes = getChangesFromDb(MODELS);
    const { prices, meta } = buildAllEndpoints(MODELS);

    return NextResponse.json({
      models: MODELS, cloudPrices: prices, cloudMeta: meta, changes,
      source: 'static (error)', slot, updatedAt: new Date().toISOString(),
    });
  }
}
