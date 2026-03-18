export interface Dict {
  // header
  title: string; fxLoading: string; fxLive: string; fxFallback: string;
  // tabs
  tabBoard: string; tabCloud: string; tabTrend: string; tabCompare: string;
  // units & sort
  sortBlend: string; sortInput: string; sortOutput: string; sortEff: string;
  // price
  input: string; output: string; blended: string; perfCost: string; perMonth: string;
  // badges
  frontier: string; reasoning: string; value: string; fast: string; open: string;
  // calculator
  costCalc: string; inputTokens: string; outputTokens: string; callsMonth: string;
  advanced: string; cacheHit: string; reasonMul: string; longCtxAuto: string;
  // cloud
  allModels: string; model: string; provider: string; tier: string;
  // trend
  m3: string; m6: string; m12: string; trendReal: string; trendSim: string; unit1M: string;
  // compare
  cachedInput: string; benchmark: string; costBench: string; speedTok: string;
  ctxK: string; efficiency: string; winsIn: string;
  // radar
  rBench: string; rSpeed: string; rCtx: string; rEff: string; rLowIn: string; rLowOut: string;
}

export const LOCALES = [
  { code: 'ko', label: '한국어', flag: '🇰🇷' },
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'ja', label: '日本語', flag: '🇯🇵' },
  { code: 'zh', label: '中文', flag: '🇨🇳' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'pt', label: 'Português', flag: '🇧🇷' },
  { code: 'it', label: 'Italiano', flag: '🇮🇹' },
  { code: 'nl', label: 'Nederlands', flag: '🇳🇱' },
  { code: 'pl', label: 'Polski', flag: '🇵🇱' },
  { code: 'sv', label: 'Svenska', flag: '🇸🇪' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷' },
  { code: 'ar', label: 'العربية', flag: '🇸🇦' },
  { code: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
  { code: 'id', label: 'Bahasa', flag: '🇮🇩' },
  { code: 'vi', label: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'th', label: 'ไทย', flag: '🇹🇭' },
] as const;

export type LocaleCode = typeof LOCALES[number]['code'];
