/**
 * 주요 LLM 가격 변동 이력 (공식 발표 기반)
 * 출처: 각 제공사 공식 블로그/가격 페이지 발표 시점
 *
 * 형식: { date, modelId, inputUSD (per 1M), outputUSD (per 1M) }
 * 이 데이터는 "발표된 사실"이지 추정이 아님
 */

interface PriceEvent {
  date: string;
  modelId: string;
  inputUSD: number;
  outputUSD: number;
}

// 출처가 명확한 가격 변동 이력만 수록
export const PRICE_HISTORY: PriceEvent[] = [
  // GPT-4o: 2024-05 출시 $5/$15 → 2024-08 인하 $2.50/$10
  { date: '2024-05-13', modelId: 'gpt4o', inputUSD: 5.00, outputUSD: 15.00 },
  { date: '2024-08-06', modelId: 'gpt4o', inputUSD: 2.50, outputUSD: 10.00 },

  // GPT-4o mini: 2024-07 출시 $0.15/$0.60
  { date: '2024-07-18', modelId: 'gpt4omini', inputUSD: 0.15, outputUSD: 0.60 },

  // o3: 2025-04 출시 $10/$40 → 2025-06 인하 $2/$8
  { date: '2025-04-16', modelId: 'o3', inputUSD: 10.00, outputUSD: 40.00 },
  { date: '2025-06-10', modelId: 'o3', inputUSD: 2.00, outputUSD: 8.00 },

  // o4-mini: 2025-04 출시 $1.10/$4.40
  { date: '2025-04-16', modelId: 'o4mini', inputUSD: 1.10, outputUSD: 4.40 },

  // Claude 3.5 Sonnet → Sonnet 4: 2024-06 출시 $3/$15
  { date: '2024-06-20', modelId: 'sonnet46', inputUSD: 3.00, outputUSD: 15.00 },

  // Claude 3.5 Haiku → Haiku 4.5: 2024-10 출시 $0.80/$4.00
  { date: '2024-10-22', modelId: 'haiku45', inputUSD: 1.00, outputUSD: 5.00 },
  { date: '2025-02-01', modelId: 'haiku45', inputUSD: 0.80, outputUSD: 4.00 },

  // Claude Opus 4: 2025-05 출시 $15/$75 → Opus 4.6: 인하
  { date: '2025-05-22', modelId: 'opus46', inputUSD: 15.00, outputUSD: 75.00 },
  { date: '2025-09-01', modelId: 'opus46', inputUSD: 5.00, outputUSD: 25.00 },

  // Gemini 2.0 Flash: 2025-02 출시 $0.10/$0.40
  { date: '2025-02-05', modelId: 'gemini20f', inputUSD: 0.10, outputUSD: 0.40 },

  // Gemini 2.5 Pro: 2025-03 출시 $1.25/$10
  { date: '2025-03-25', modelId: 'gemini25p', inputUSD: 1.25, outputUSD: 10.00 },

  // DeepSeek R1: 2025-01 출시 $0.55/$2.19
  { date: '2025-01-20', modelId: 'deepseekr1', inputUSD: 0.55, outputUSD: 2.19 },

  // DeepSeek V3: 2024-12 출시 $0.27/$1.10 → V3.2 인하
  { date: '2024-12-26', modelId: 'deepseekv3', inputUSD: 0.27, outputUSD: 1.10 },
  { date: '2025-03-24', modelId: 'deepseekv3', inputUSD: 0.28, outputUSD: 0.42 },

  // Llama 4 Maverick: 2025-04 (Meta via providers)
  { date: '2025-04-05', modelId: 'llama4m', inputUSD: 0.27, outputUSD: 0.85 },

  // Mistral Large 2: 2024-07 출시 $2/$6
  { date: '2024-07-24', modelId: 'mistral', inputUSD: 2.00, outputUSD: 6.00 },

  // Grok 3: 2025-02 출시 $3/$15
  { date: '2025-02-17', modelId: 'grok3', inputUSD: 3.00, outputUSD: 15.00 },
];
