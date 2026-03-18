# 데이터: 클라우드 마켓플레이스 가격 (`src/lib/cloudPrices.ts`)

## 전체 구현

```typescript
import { CloudPrice } from '@/types';

export const CLOUD_PRICES: CloudPrice[] = [
  // ── GPT-4o ──────────────────────────────────────────────────────────────────
  { modelId: 'gpt4o',     provider: 'Direct API (OpenAI)', cloudBadge: 'direct', tier: 'Standard',   inputUSD: 2.50,  outputUSD: 10.00 },
  { modelId: 'gpt4o',     provider: 'Azure AI Foundry',    cloudBadge: 'azure',  tier: 'Standard',   inputUSD: 2.50,  outputUSD: 10.00 },
  { modelId: 'gpt4o',     provider: 'Azure AI Foundry',    cloudBadge: 'azure',  tier: 'Batch',      inputUSD: 1.25,  outputUSD: 5.00  },

  // ── GPT-4o mini ─────────────────────────────────────────────────────────────
  { modelId: 'gpt4omini', provider: 'Direct API (OpenAI)', cloudBadge: 'direct', tier: 'Standard',   inputUSD: 0.15,  outputUSD: 0.60  },
  { modelId: 'gpt4omini', provider: 'Azure AI Foundry',    cloudBadge: 'azure',  tier: 'Standard',   inputUSD: 0.165, outputUSD: 0.66  },
  { modelId: 'gpt4omini', provider: 'Azure AI Foundry',    cloudBadge: 'azure',  tier: 'Batch',      inputUSD: 0.075, outputUSD: 0.30  },

  // ── o3 ──────────────────────────────────────────────────────────────────────
  { modelId: 'o3',        provider: 'Direct API (OpenAI)', cloudBadge: 'direct', tier: 'Standard',   inputUSD: 10.00, outputUSD: 40.00 },
  { modelId: 'o3',        provider: 'Azure AI Foundry',    cloudBadge: 'azure',  tier: 'Standard',   inputUSD: 10.00, outputUSD: 40.00 },

  // ── GPT-5.4 ─────────────────────────────────────────────────────────────────
  { modelId: 'gpt54',     provider: 'Direct API (OpenAI)', cloudBadge: 'direct', tier: 'Standard',   inputUSD: 2.50,  outputUSD: 15.00 },
  { modelId: 'gpt54',     provider: 'Azure AI Foundry',    cloudBadge: 'azure',  tier: 'Standard',   inputUSD: 2.50,  outputUSD: 15.00 },
  { modelId: 'gpt54',     provider: 'Azure AI Foundry',    cloudBadge: 'azure',  tier: 'Batch',      inputUSD: 1.25,  outputUSD: 7.50  },

  // ── Claude Opus 4.6 ────────────────────────────────────────────────────────
  { modelId: 'opus46',    provider: 'Direct API (Anthropic)', cloudBadge: 'direct', tier: 'Standard', inputUSD: 5.00,  outputUSD: 25.00 },
  { modelId: 'opus46',    provider: 'AWS Bedrock',          cloudBadge: 'aws',    tier: 'Standard',   inputUSD: 5.00,  outputUSD: 25.00 },
  { modelId: 'opus46',    provider: 'AWS Bedrock',          cloudBadge: 'aws',    tier: 'Batch',      inputUSD: 2.50,  outputUSD: 12.50 },
  { modelId: 'opus46',    provider: 'GCP Vertex AI',        cloudBadge: 'gcp',    tier: 'Standard',   inputUSD: 5.00,  outputUSD: 25.00 },

  // ── Claude Sonnet 4.6 ───────────────────────────────────────────────────────
  { modelId: 'sonnet46',  provider: 'Direct API (Anthropic)', cloudBadge: 'direct', tier: 'Standard', inputUSD: 3.00,  outputUSD: 15.00 },
  { modelId: 'sonnet46',  provider: 'AWS Bedrock',          cloudBadge: 'aws',    tier: 'Standard',   inputUSD: 3.00,  outputUSD: 15.00 },
  { modelId: 'sonnet46',  provider: 'AWS Bedrock',          cloudBadge: 'aws',    tier: 'Batch',      inputUSD: 1.50,  outputUSD: 7.50  },
  { modelId: 'sonnet46',  provider: 'GCP Vertex AI',        cloudBadge: 'gcp',    tier: 'Standard',   inputUSD: 3.00,  outputUSD: 15.00 },

  // ── Claude Haiku 4.5 ────────────────────────────────────────────────────────
  { modelId: 'haiku45',   provider: 'Direct API (Anthropic)', cloudBadge: 'direct', tier: 'Standard', inputUSD: 0.80,  outputUSD: 4.00  },
  { modelId: 'haiku45',   provider: 'AWS Bedrock',          cloudBadge: 'aws',    tier: 'Standard',   inputUSD: 0.80,  outputUSD: 4.00  },
  { modelId: 'haiku45',   provider: 'AWS Bedrock',          cloudBadge: 'aws',    tier: 'Batch',      inputUSD: 0.40,  outputUSD: 2.00  },

  // ── Gemini 2.5 Pro ──────────────────────────────────────────────────────────
  { modelId: 'gemini25p', provider: 'Direct API (Google)',  cloudBadge: 'direct', tier: 'Standard',   inputUSD: 1.25,  outputUSD: 10.00 },
  { modelId: 'gemini25p', provider: 'GCP Vertex AI',        cloudBadge: 'gcp',    tier: 'Standard',   inputUSD: 1.25,  outputUSD: 10.00 },
  { modelId: 'gemini25p', provider: 'GCP Vertex AI',        cloudBadge: 'gcp',    tier: 'Batch',      inputUSD: 0.625, outputUSD: 5.00  },

  // ── Gemini 2.0 Flash ────────────────────────────────────────────────────────
  { modelId: 'gemini20f', provider: 'Direct API (Google)',  cloudBadge: 'direct', tier: 'Standard',   inputUSD: 0.10,  outputUSD: 0.40  },
  { modelId: 'gemini20f', provider: 'GCP Vertex AI',        cloudBadge: 'gcp',    tier: 'Standard',   inputUSD: 0.10,  outputUSD: 0.40  },

  // ── Llama 4 Maverick ────────────────────────────────────────────────────────
  { modelId: 'llama4m',   provider: 'AWS Bedrock',          cloudBadge: 'aws',    tier: 'Standard',   inputUSD: 0.24,  outputUSD: 0.97  },
  { modelId: 'llama4m',   provider: 'AWS Bedrock',          cloudBadge: 'aws',    tier: 'Flex',       inputUSD: 0.12,  outputUSD: 0.485, notes: 'Flex: 50% 할인, 비동기' },
  { modelId: 'llama4m',   provider: 'GCP Vertex AI',        cloudBadge: 'gcp',    tier: 'Standard',   inputUSD: 0.27,  outputUSD: 0.85  },
  { modelId: 'llama4m',   provider: 'Together AI',          cloudBadge: 'together', tier: 'Standard', inputUSD: 0.27,  outputUSD: 0.85  },
  { modelId: 'llama4m',   provider: 'Fireworks AI',         cloudBadge: 'fireworks', tier: 'Standard', inputUSD: 0.22,  outputUSD: 0.88  },
  { modelId: 'llama4m',   provider: 'Deepinfra',            cloudBadge: 'deepinfra', tier: 'Standard', inputUSD: 0.20,  outputUSD: 0.80  },

  // ── DeepSeek R1 ─────────────────────────────────────────────────────────────
  { modelId: 'deepseekr1',provider: 'Direct API (DeepSeek)',cloudBadge: 'direct', tier: 'Standard',   inputUSD: 0.55,  outputUSD: 2.19  },
  { modelId: 'deepseekr1',provider: 'AWS Bedrock',          cloudBadge: 'aws',    tier: 'Standard',   inputUSD: 0.55,  outputUSD: 2.19  },
  { modelId: 'deepseekr1',provider: 'Together AI',          cloudBadge: 'together', tier: 'Standard', inputUSD: 0.55,  outputUSD: 2.19  },
  { modelId: 'deepseekr1',provider: 'Fireworks AI',         cloudBadge: 'fireworks', tier: 'Standard', inputUSD: 0.55,  outputUSD: 2.19  },

  // ── DeepSeek V3.2 ──────────────────────────────────────────────────────────
  { modelId: 'deepseekv3',provider: 'Direct API (DeepSeek)',cloudBadge: 'direct', tier: 'Standard',   inputUSD: 0.28,  outputUSD: 0.42  },
  { modelId: 'deepseekv3',provider: 'Together AI',          cloudBadge: 'together', tier: 'Standard', inputUSD: 0.28,  outputUSD: 0.42  },
];
```

→ 가격 업데이트 주기 및 티어 설명: [cloud-tiers.md](./cloud-tiers.md)
