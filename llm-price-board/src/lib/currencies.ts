import { Currency } from '@/types';

export const BASE_CURRENCIES: Currency[] = [
  { code: 'USD', symbol: '$',  name: '미국 달러',     flag: '🇺🇸', rate: 1.0000 },
  { code: 'KRW', symbol: '₩',  name: '한국 원',       flag: '🇰🇷', rate: 1370.0 },
  { code: 'EUR', symbol: '€',  name: '유로',          flag: '🇪🇺', rate: 0.9200 },
  { code: 'JPY', symbol: '¥',  name: '일본 엔',       flag: '🇯🇵', rate: 149.50 },
  { code: 'GBP', symbol: '£',  name: '영국 파운드',   flag: '🇬🇧', rate: 0.7900 },
  { code: 'CNY', symbol: '¥',  name: '중국 위안',     flag: '🇨🇳', rate: 7.2400 },
  { code: 'INR', symbol: '₹',  name: '인도 루피',     flag: '🇮🇳', rate: 83.200 },
  { code: 'SGD', symbol: 'S$', name: '싱가포르 달러', flag: '🇸🇬', rate: 1.3400 },
];
