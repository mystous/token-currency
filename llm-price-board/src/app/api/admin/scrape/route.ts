import { NextRequest, NextResponse } from 'next/server';
import { crawlAWS, crawlAzure, crawlGCP, type CrawledPrice } from '@/lib/crawler';
import { upsertCloudPrices, getCloudPricesMeta, deleteCloudPrice, getCloudPricesFromDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

function checkAuth(req: NextRequest): boolean {
  const pw = req.headers.get('x-admin-password') ?? req.nextUrl.searchParams.get('pw');
  return pw === process.env.ADMIN_PASSWORD;
}

export async function GET(req: NextRequest) {
  if (!checkAuth(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ prices: getCloudPricesFromDb(), meta: getCloudPricesMeta() });
}

export async function POST(req: NextRequest) {
  if (!checkAuth(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const action = body.action as string;

  if (action === 'crawl') {
    const provider = body.provider as string;
    const results: { provider: string; count: number; error?: string }[] = [];

    const crawlers: Record<string, { fn: () => Promise<CrawledPrice[]>; label: string }> = {
      aws: { fn: crawlAWS, label: 'AWS Bedrock' },
      azure: { fn: crawlAzure, label: 'Azure OpenAI' },
      gcp: { fn: crawlGCP, label: 'GCP Vertex AI' },
    };

    const targets = provider === 'all' ? Object.keys(crawlers) : [provider];
    for (const key of targets) {
      const crawler = crawlers[key];
      if (!crawler) continue;
      try {
        const prices = await crawler.fn();
        const count = upsertCloudPrices(prices);
        results.push({ provider: crawler.label, count });
      } catch (err: any) {
        results.push({ provider: crawler.label, count: 0, error: err.message });
      }
    }
    return NextResponse.json({ action: 'crawl', results });
  }

  if (action === 'add') {
    const price: CrawledPrice = {
      model_id: body.model_id, model_name: body.model_name,
      provider: body.provider, cloud_badge: body.cloud_badge,
      tier: body.tier ?? 'Standard',
      input_usd: body.input_usd, output_usd: body.output_usd,
      region: body.region ?? null, source_url: body.source_url ?? null,
      scraped_at: new Date().toISOString(),
    };
    const count = upsertCloudPrices([price]);
    return NextResponse.json({ action: 'add', count });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  if (!checkAuth(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await req.json();
  deleteCloudPrice(id);
  return NextResponse.json({ action: 'delete', id });
}
