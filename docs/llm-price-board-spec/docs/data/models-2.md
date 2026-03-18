# 데이터: LLM 모델 마스터 — Meta / DeepSeek / Mistral / xAI

`src/lib/models.ts` 전체 구현의 후반부. 전반부는 [models.md](./models.md) 참조.

```typescript
  // ── Meta ────────────────────────────────────────────────────────────────────
  {
    id: 'llama4m',
    name: 'Llama 4 Maverick',
    short: 'Llama 4M',
    provider: 'Meta',
    badge: 'open',
    inputUSD: 0.27,
    outputUSD: 0.85,
    bench: 73,
    speed: 140,
    ctx: '128K',
    ctxN: 128,
  },
  // ── DeepSeek ────────────────────────────────────────────────────────────────
  {
    id: 'deepseekr1',
    name: 'DeepSeek R1',
    short: 'DS R1',
    provider: 'DeepSeek',
    badge: 'reasoning',
    inputUSD: 0.55,
    outputUSD: 2.19,
    cachedInputUSD: 0.14,
    hasReasoning: true,
    bench: 79,
    speed: 60,
    ctx: '64K',
    ctxN: 64,
  },
  {
    id: 'deepseekv3',
    name: 'DeepSeek V3.2',
    short: 'DS V3.2',
    provider: 'DeepSeek',
    badge: 'value',
    inputUSD: 0.28,
    outputUSD: 0.42,
    cachedInputUSD: 0.07,
    bench: 68,
    speed: 120,
    ctx: '164K',
    ctxN: 164,
  },
  // ── Mistral ─────────────────────────────────────────────────────────────────
  {
    id: 'mistral',
    name: 'Mistral Large 2',
    short: 'Mistral L2',
    provider: 'Mistral',
    badge: 'value',
    inputUSD: 2.00,
    outputUSD: 6.00,
    bench: 65,
    speed: 100,
    ctx: '128K',
    ctxN: 128,
  },
  // ── xAI ─────────────────────────────────────────────────────────────────────
  {
    id: 'grok3',
    name: 'Grok 3',
    short: 'Grok 3',
    provider: 'xAI',
    badge: 'frontier',
    inputUSD: 3.00,
    outputUSD: 15.00,
    bench: 76,
    speed: 85,
    ctx: '131K',
    ctxN: 131,
  },
];
```

## 모델 요약 테이블 (16개)

| ID | 모델명 | Provider | Badge | Input | Output | Cache | Reasoning | LongCtx |
|---|---|---|---|---|---|---|---|---|
| gpt4o | GPT-4o | OpenAI | frontier | $2.50 | $10.00 | $1.25 | - | - |
| gpt4omini | GPT-4o mini | OpenAI | fast | $0.15 | $0.60 | $0.075 | - | - |
| o3 | o3 | OpenAI | reasoning | $10.00 | $40.00 | $2.50 | ✅ | - |
| o4mini | o4-mini | OpenAI | reasoning | $1.10 | $4.40 | $0.275 | ✅ | - |
| gpt54 | GPT-5.4 | OpenAI | frontier | $2.50 | $15.00 | $0.25 | - | 272K |
| opus46 | Opus 4.6 | Anthropic | frontier | $5.00 | $25.00 | W:$6.25/R:$0.50 | ✅ | 200K |
| sonnet46 | Sonnet 4.6 | Anthropic | frontier | $3.00 | $15.00 | W:$3.75/R:$0.30 | ✅ | 200K |
| haiku45 | Haiku 4.5 | Anthropic | fast | $0.80 | $4.00 | W:$1.00/R:$0.08 | - | - |
| gemini25p | Gemini 2.5 Pro | Google | frontier | $1.25 | $10.00 | - | ✅ | 200K |
| gemini20f | Gemini 2.0 Flash | Google | fast | $0.10 | $0.40 | - | - | - |
| gemini25fl | Gemini 2.5 Flash-Lite | Google | value | $0.10 | $0.40 | - | ✅ | - |
| llama4m | Llama 4 Maverick | Meta | open | $0.27 | $0.85 | - | - | - |
| deepseekr1 | DeepSeek R1 | DeepSeek | reasoning | $0.55 | $2.19 | $0.14 | ✅ | - |
| deepseekv3 | DeepSeek V3.2 | DeepSeek | value | $0.28 | $0.42 | $0.07 | - | - |
| mistral | Mistral Large 2 | Mistral | value | $2.00 | $6.00 | - | - | - |
| grok3 | Grok 3 | xAI | frontier | $3.00 | $15.00 | - | - | - |
