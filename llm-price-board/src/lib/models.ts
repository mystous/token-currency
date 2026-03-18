import { LLMModel } from '@/types';

// 모델 레지스트리 — 가격은 OpenRouter API에서 라이브로 채워짐
// inputUSD/outputUSD = 0 → OpenRouter 매칭 안 되면 가격 미표시
export const MODELS: LLMModel[] = [
  { id: 'gpt4o',      name: 'GPT-4o',              short: 'GPT-4o',      provider: 'OpenAI',    badge: 'frontier',  inputUSD: 0, outputUSD: 0, ctx: '128K',  ctxN: 128 },
  { id: 'gpt4omini',  name: 'GPT-4o mini',         short: '4o mini',     provider: 'OpenAI',    badge: 'fast',      inputUSD: 0, outputUSD: 0, ctx: '128K',  ctxN: 128 },
  { id: 'o3',         name: 'o3',                   short: 'o3',          provider: 'OpenAI',    badge: 'reasoning', inputUSD: 0, outputUSD: 0, hasReasoning: true, ctx: '200K', ctxN: 200 },
  { id: 'o4mini',     name: 'o4-mini',              short: 'o4-mini',     provider: 'OpenAI',    badge: 'reasoning', inputUSD: 0, outputUSD: 0, hasReasoning: true, ctx: '200K', ctxN: 200 },
  { id: 'opus46',     name: 'Claude Opus 4.6',      short: 'Opus 4.6',    provider: 'Anthropic', badge: 'frontier',  inputUSD: 0, outputUSD: 0, hasReasoning: true, ctx: '1M',   ctxN: 1000 },
  { id: 'sonnet46',   name: 'Claude Sonnet 4.6',    short: 'Sonnet 4.6',  provider: 'Anthropic', badge: 'frontier',  inputUSD: 0, outputUSD: 0, hasReasoning: true, ctx: '200K', ctxN: 200 },
  { id: 'haiku45',    name: 'Claude Haiku 4.5',     short: 'Haiku 4.5',   provider: 'Anthropic', badge: 'fast',      inputUSD: 0, outputUSD: 0, ctx: '200K',  ctxN: 200 },
  { id: 'gemini25p',  name: 'Gemini 2.5 Pro',       short: 'Gemini 2.5P', provider: 'Google',    badge: 'frontier',  inputUSD: 0, outputUSD: 0, hasReasoning: true, ctx: '1M',   ctxN: 1000 },
  { id: 'gemini20f',  name: 'Gemini 2.0 Flash',     short: 'Gemini Flash',provider: 'Google',    badge: 'fast',      inputUSD: 0, outputUSD: 0, ctx: '1M',   ctxN: 1000 },
  { id: 'llama4m',    name: 'Llama 4 Maverick',     short: 'Llama 4M',    provider: 'Meta',      badge: 'open',      inputUSD: 0, outputUSD: 0, ctx: '128K',  ctxN: 128 },
  { id: 'deepseekr1', name: 'DeepSeek R1',          short: 'DS R1',       provider: 'DeepSeek',  badge: 'reasoning', inputUSD: 0, outputUSD: 0, hasReasoning: true, ctx: '64K',  ctxN: 64 },
  { id: 'deepseekv3', name: 'DeepSeek V3.2',        short: 'DS V3.2',     provider: 'DeepSeek',  badge: 'value',     inputUSD: 0, outputUSD: 0, ctx: '164K',  ctxN: 164 },
  { id: 'mistral',    name: 'Mistral Large 2',      short: 'Mistral L2',  provider: 'Mistral',   badge: 'value',     inputUSD: 0, outputUSD: 0, ctx: '128K',  ctxN: 128 },
  { id: 'grok3',      name: 'Grok 3',               short: 'Grok 3',      provider: 'xAI',       badge: 'frontier',  inputUSD: 0, outputUSD: 0, ctx: '131K',  ctxN: 131 },
];

export const getBlend = (m: LLMModel): number =>
  m.inputUSD * 0.75 + m.outputUSD * 0.25;
