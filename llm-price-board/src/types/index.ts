export type BadgeType = 'frontier' | 'value' | 'fast' | 'open' | 'reasoning';
export type UnitMode = '1m' | '1k' | '1';
export type SortMode = 'blend' | 'input' | 'output';
export type CloudBadge = 'direct' | 'aws' | 'azure' | 'gcp' | 'together' | 'fireworks' | 'deepinfra';
export type TierType = 'Standard' | 'Batch' | 'Provisioned' | 'Priority' | 'Flex';

export interface LLMModel {
  id: string;
  name: string;
  short: string;
  provider: string;
  badge: BadgeType;
  inputUSD: number;      // from OpenRouter API (live)
  outputUSD: number;     // from OpenRouter API (live)
  hasReasoning?: boolean;
  ctx: string;           // context window display ("128K")
  ctxN: number;          // context window in K units
  isLive?: boolean;      // true = price from OpenRouter, false = no price data
}

export interface CloudPrice {
  modelId: string;
  provider: string;
  cloudBadge: CloudBadge;
  tier: TierType;
  inputUSD: number;
  outputUSD: number;
  region?: string;
  notes?: string;
}

export interface Currency {
  code: string;
  symbol: string;
  name: string;
  flag: string;
  rate: number;          // vs USD — fallback, overwritten by live FX API
}

export interface SharedProps {
  unit: UnitMode;
  currency: string;
  currencies: Currency[];
}
