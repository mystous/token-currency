import { DbCloudPrice } from './db';

type CrawledPrice = Omit<DbCloudPrice, 'id' | 'updated_at'>;

// 모델 매칭
const MODELS: [RegExp, string, string][] = [
  // 순서 중요: 더 구체적인 패턴을 먼저
  [/o4[\s-]*mini/i, 'o4mini', 'o4-mini'],
  [/\bo3\b/i, 'o3', 'o3'],
  [/gpt[\s-]*4o[\s-]*mini/i, 'gpt4omini', 'GPT-4o mini'],
  [/gpt[\s-]*4o/i, 'gpt4o', 'GPT-4o'],
  [/gpt[\s-]*5/i, 'gpt54', 'GPT-5.4'],
  [/claude\s*(4|sonnet\s*4|opus\s*4)/i, 'sonnet46', 'Claude Sonnet 4.6'],
  [/claude\s*3\.5\s*sonnet/i, 'sonnet46', 'Claude Sonnet 4.6'],
  [/claude\s*(3\.5\s*)?haiku/i, 'haiku45', 'Claude Haiku 4.5'],
  [/claude\s*opus/i, 'opus46', 'Claude Opus 4.6'],
  [/llama\s*4/i, 'llama4m', 'Llama 4 Maverick'],
  [/llama\s*3\.3/i, 'llama4m', 'Llama 4 Maverick'],
  [/mistral\s*large/i, 'mistral', 'Mistral Large 2'],
  [/deepseek.*r1/i, 'deepseekr1', 'DeepSeek R1'],
  [/deepseek/i, 'deepseekv3', 'DeepSeek V3.2'],
  [/gemini.*2\.5.*pro/i, 'gemini25p', 'Gemini 2.5 Pro'],
  [/gemini.*2\.0.*flash/i, 'gemini20f', 'Gemini 2.0 Flash'],
  [/gemini.*flash/i, 'gemini20f', 'Gemini 2.0 Flash'],
  [/grok/i, 'grok3', 'Grok 3'],
];

function matchModel(text: string): { id: string; name: string } | null {
  for (const [re, id, name] of MODELS) {
    if (re.test(text)) return { id, name };
  }
  return null;
}

function parsePrice(text: string): number {
  const match = text.match(/\$?([\d,]+\.?\d*)/);
  if (!match) return 0;
  return parseFloat(match[1].replace(/,/g, ''));
}

/** AWS Bedrock 크롤링 (HTML fetch + regex 파싱) */
export async function crawlAWS(): Promise<CrawledPrice[]> {
  const sourceUrl = 'https://aws.amazon.com/bedrock/pricing/';
  const now = new Date().toISOString();

  const res = await fetch(sourceUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LLMPriceBot/1.0)' },
  });
  if (!res.ok) throw new Error(`AWS ${res.status}`);
  const html = await res.text();

  // <tr> 블록 추출
  const trBlocks = html.match(/<tr[\s\S]*?<\/tr>/gi) || [];
  const results: CrawledPrice[] = [];
  const seen = new Set<string>();

  for (const tr of trBlocks) {
    const tds = (tr.match(/<td[\s\S]*?<\/td>/gi) || [])
      .map(td => td.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim());

    if (tds.length < 3) continue;

    // 행 전체 텍스트에서 모델 매칭
    const rowText = tds.join(' ');
    const model = matchModel(rowText);
    if (!model) continue;

    // 가격 추출 ($/1M tokens 형식)
    const prices = tds.map(parsePrice).filter(p => p > 0);
    if (prices.length < 2) continue;

    // On Demand 테이블: [입력, 출력] 또는 [입력, 출력, 배치입력, 배치출력]
    // 가격이 합리적인 범위인지 확인 (0.01 ~ 100 per 1M)
    const reasonable = prices.filter(p => p >= 0.01 && p <= 200);
    if (reasonable.length < 2) continue;

    const input = reasonable[0];
    const output = reasonable[1];
    const key = `${model.id}-Standard`;
    if (seen.has(key)) continue;
    seen.add(key);

    results.push({
      model_id: model.id, model_name: model.name,
      provider: 'AWS Bedrock', cloud_badge: 'aws', tier: 'Standard',
      input_usd: input, output_usd: output,
      region: 'us-east-1', source_url: sourceUrl, scraped_at: now,
    });

    // 배치 가격이 있으면 추가
    if (reasonable.length >= 4) {
      const bKey = `${model.id}-Batch`;
      if (!seen.has(bKey)) {
        seen.add(bKey);
        results.push({
          model_id: model.id, model_name: model.name,
          provider: 'AWS Bedrock', cloud_badge: 'aws', tier: 'Batch',
          input_usd: reasonable[2], output_usd: reasonable[3],
          region: 'us-east-1', source_url: sourceUrl, scraped_at: now,
        });
      }
    }
  }

  return results;
}

/** Azure 크롤링 (Retail Prices API) */
export async function crawlAzure(): Promise<CrawledPrice[]> {
  const sourceUrl = 'https://azure.microsoft.com/pricing/details/cognitive-services/openai-service/';
  const now = new Date().toISOString();
  const apiUrl = 'https://prices.azure.com/api/retail/prices?' +
    encodeURIComponent('$filter') + '=' + encodeURIComponent("contains(productName,'OpenAI')") +
    '&' + encodeURIComponent('$top') + '=1000';

  const res = await fetch(apiUrl, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Azure API ${res.status}`);
  const data = await res.json();

  const priceMap: Record<string, CrawledPrice> = {};

  for (const item of data.Items ?? []) {
    const meter: string = item.meterName ?? '';
    const unit: string = item.unitOfMeasure ?? '';
    const price: number = item.unitPrice ?? 0;
    if (price <= 0) continue;

    // 토큰 과금만 (training, hosting, fine-tuning, audio, realtime, transcribe 제외)
    if (!unit.includes('K') && !unit.includes('Token')) continue;
    if (/train|host|grader|rft|ft[ -]|aud|audio|rt-|realtime|transcri|tts|cached|cchd/i.test(meter)) continue;

    const model = matchModel(meter);
    if (!model) continue;

    const isInput = /inp/i.test(meter) && !/cchd|cached/i.test(meter);
    const isOutput = /out|opt/i.test(meter);
    if (!isInput && !isOutput) continue;

    const isBatch = /batch/i.test(meter);
    const isGlobal = /glbl|gl\b/i.test(meter);
    // Global 또는 Batch만 (regional, data zone 제외)
    if (!isGlobal && !isBatch) continue;
    if (/dzone|dz|regnl|rgnl/i.test(meter)) continue;

    const tier = isBatch ? 'Batch' : 'Standard';
    const key = `${model.id}-${tier}`;

    if (!priceMap[key]) {
      priceMap[key] = {
        model_id: model.id, model_name: model.name,
        provider: 'Azure OpenAI', cloud_badge: 'azure', tier,
        input_usd: 0, output_usd: 0,
        region: 'Global', source_url: sourceUrl, scraped_at: now,
      };
    }

    // Azure 가격은 per 1K tokens → per 1M으로 변환
    const perMillion = price * 1000;
    if (isInput) priceMap[key].input_usd = perMillion;
    if (isOutput) priceMap[key].output_usd = perMillion;
  }

  return Object.values(priceMap).filter(p => p.input_usd > 0 && p.output_usd > 0);
}

/** GCP Vertex AI 크롤링 (HTML fetch) */
export async function crawlGCP(): Promise<CrawledPrice[]> {
  const sourceUrl = 'https://cloud.google.com/vertex-ai/generative-ai/pricing';
  const now = new Date().toISOString();

  const res = await fetch(sourceUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LLMPriceBot/1.0)' },
  });
  if (!res.ok) throw new Error(`GCP ${res.status}`);
  const html = await res.text();

  const trBlocks = html.match(/<tr[\s\S]*?<\/tr>/gi) || [];
  const results: CrawledPrice[] = [];
  const seen = new Set<string>();

  for (const tr of trBlocks) {
    const tds = (tr.match(/<td[\s\S]*?<\/td>/gi) || [])
      .map(td => td.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim());

    if (tds.length < 2) continue;
    const rowText = tds.join(' ');
    const model = matchModel(rowText);
    if (!model) continue;

    const prices = tds.map(parsePrice).filter(p => p > 0 && p < 200);
    if (prices.length < 2) continue;

    const key = `${model.id}-Standard`;
    if (seen.has(key)) continue;
    seen.add(key);

    results.push({
      model_id: model.id, model_name: model.name,
      provider: 'GCP Vertex AI', cloud_badge: 'gcp', tier: 'Standard',
      input_usd: prices[0], output_usd: prices[1],
      region: 'us-central1', source_url: sourceUrl, scraped_at: now,
    });
  }

  return results;
}

export { type CrawledPrice };
