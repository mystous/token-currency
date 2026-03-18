import { LLMModel } from '@/types';
import { MODELS } from './models';

// OpenRouter model ID → 우리 model ID 매핑
const OR_MAP: Record<string, string> = {
  'openai/gpt-4o': 'gpt4o',
  'openai/gpt-4o-2024-11-20': 'gpt4o',
  'openai/gpt-4o-mini': 'gpt4omini',
  'openai/gpt-4o-mini-2024-07-18': 'gpt4omini',
  'openai/o3': 'o3',
  'openai/o3-2025-04-16': 'o3',
  'openai/o4-mini': 'o4mini',
  'openai/o4-mini-2025-04-16': 'o4mini',
  'anthropic/claude-opus-4': 'opus46',
  'anthropic/claude-opus-4:beta': 'opus46',
  'anthropic/claude-sonnet-4': 'sonnet46',
  'anthropic/claude-sonnet-4:beta': 'sonnet46',
  'anthropic/claude-haiku-3.5': 'haiku45',
  'anthropic/claude-3.5-haiku': 'haiku45',
  'anthropic/claude-3.5-haiku-20241022': 'haiku45',
  'google/gemini-2.5-pro-preview': 'gemini25p',
  'google/gemini-2.5-pro': 'gemini25p',
  'google/gemini-2.0-flash-001': 'gemini20f',
  'google/gemini-2.0-flash': 'gemini20f',
  'google/gemini-2.0-flash-exp:free': 'gemini20f',
  'meta-llama/llama-4-maverick': 'llama4m',
  'meta-llama/llama-4-maverick-instruct': 'llama4m',
  'deepseek/deepseek-r1': 'deepseekr1',
  'deepseek/deepseek-r1-0528': 'deepseekr1',
  'deepseek/deepseek-chat-v3-0324': 'deepseekv3',
  'deepseek/deepseek-chat': 'deepseekv3',
  'deepseek/deepseek-v3-0324': 'deepseekv3',
  'mistralai/mistral-large': 'mistral',
  'mistralai/mistral-large-2': 'mistral',
  'mistralai/mistral-large-2411': 'mistral',
  'x-ai/grok-3': 'grok3',
  'x-ai/grok-3-beta': 'grok3',
};

interface ORModel {
  id: string;
  name: string;
  pricing: { prompt: string; completion: string };
  context_length: number;
}

interface LivePrice {
  inputUSD: number;
  outputUSD: number;
  ctxN: number;
  ctx: string;
}

export async function fetchOpenRouterPrices(): Promise<Partial<Record<string, LivePrice>>> {
  const res = await fetch('https://openrouter.ai/api/v1/models', {
    headers: { 'Accept': 'application/json' },
  });
  if (!res.ok) throw new Error(`OpenRouter API ${res.status}`);
  const { data } = await res.json() as { data: ORModel[] };

  const prices: Partial<Record<string, LivePrice>> = {};

  for (const orModel of data) {
    const ourId = OR_MAP[orModel.id];
    if (!ourId || prices[ourId]) continue;

    const prompt = parseFloat(orModel.pricing.prompt);
    const completion = parseFloat(orModel.pricing.completion);
    if (isNaN(prompt) || isNaN(completion) || prompt <= 0 || completion <= 0) continue;

    const ctxN = Math.round(orModel.context_length / 1000);
    prices[ourId] = {
      inputUSD: prompt * 1_000_000,
      outputUSD: completion * 1_000_000,
      ctxN,
      ctx: ctxN >= 1000 ? `${(ctxN / 1000).toFixed(0)}M` : `${ctxN}K`,
    };
  }

  return prices;
}

export function mergeWithLivePrices(
  livePrices: Partial<Record<string, LivePrice>>
): LLMModel[] {
  return MODELS.map(m => {
    const live = livePrices[m.id];
    if (!live) return { ...m, isLive: false };
    return {
      ...m,
      inputUSD: live.inputUSD,
      outputUSD: live.outputUSD,
      ctx: live.ctx,
      ctxN: live.ctxN,
      isLive: true,
    };
  });
}
