import { DbCloudPrice } from './db';

type ScrapedPrice = Omit<DbCloudPrice, 'id' | 'updated_at'>;

// 모델 매칭 규칙 (meter name keyword → our model)
const AZURE_MAP: [RegExp, { id: string; name: string }][] = [
  [/4o\s*mini/i, { id: 'gpt4omini', name: 'GPT-4o mini' }],
  [/gpt.?4o/i, { id: 'gpt4o', name: 'GPT-4o' }],
  [/5\.4/i, { id: 'gpt54', name: 'GPT-5.4' }],
  [/gpt.?5\b/i, { id: 'gpt54', name: 'GPT-5.4' }],
  [/o4.?mini/i, { id: 'o4mini', name: 'o4-mini' }],
  [/\bo3\b/i, { id: 'o3', name: 'o3' }],
];

/** Azure Foundry Models — 공개 Retail Prices API */
export async function scrapeAzure(): Promise<ScrapedPrice[]> {
  const sourceUrl = 'https://azure.microsoft.com/pricing/details/cognitive-services/openai-service/';
  const now = new Date().toISOString();

  // Foundry Models에서 GPT/OpenAI 관련 조회
  let allItems: any[] = [];
  const baseUrl = `https://prices.azure.com/api/retail/prices?%24filter=contains(productName%2C%27OpenAI%27)&%24top=1000`;
  const res = await fetch(baseUrl, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Azure API ${res.status}`);
  const data = await res.json();
  allItems = data.Items ?? [];

  // 가격 추출
  const priceMap: Record<string, ScrapedPrice> = {};

  for (const item of allItems) {
    const meter: string = item.meterName ?? '';
    const price: number = item.unitPrice ?? 0;
    const region: string = item.armRegionName ?? '';

    if (price <= 0) continue;
    if (!meter.toLowerCase().includes('token')) continue;
    // Global/eastus만
    if (region && region !== 'eastus' && !meter.toLowerCase().includes('gl')) continue;

    // 모델 매칭
    let matched: { id: string; name: string } | null = null;
    for (const [re, model] of AZURE_MAP) {
      if (re.test(meter)) { matched = model; break; }
    }
    if (!matched) continue;

    const isInput = /inp|prompt/i.test(meter);
    const isOutput = /out|compl|opt/i.test(meter);
    if (!isInput && !isOutput) continue;

    const isBatch = /batch/i.test(meter);
    const tier = isBatch ? 'Batch' : 'Standard';
    const key = `${matched.id}-${tier}`;

    if (!priceMap[key]) {
      priceMap[key] = {
        model_id: matched.id, model_name: matched.name,
        provider: 'Azure OpenAI', cloud_badge: 'azure', tier,
        input_usd: 0, output_usd: 0,
        region: 'Global', source_url: sourceUrl, scraped_at: now,
      };
    }

    // 가격은 이미 per 1M tokens 단위
    if (isInput && price > priceMap[key].input_usd) priceMap[key].input_usd = price;
    if (isOutput && price > priceMap[key].output_usd) priceMap[key].output_usd = price;
  }

  return Object.values(priceMap).filter(p => p.input_usd > 0 && p.output_usd > 0);
}

export { type ScrapedPrice };
