'use client';
import useSWR from 'swr';
import { Currency } from '@/types';
import { BASE_CURRENCIES } from '@/lib/currencies';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export function useFxRates() {
  const { data, error, isLoading } = useSWR('/api/fx', fetcher, {
    refreshInterval: 5 * 60 * 1000, // 5분 (불필요한 폴링 줄임)
    revalidateOnFocus: false,
    dedupingInterval: 10_000,
  });

  const currencies: Currency[] = BASE_CURRENCIES.map(c => ({
    ...c,
    rate: c.code === 'USD' ? 1.0 : (data?.rates?.[c.code] ?? c.rate),
  }));

  return {
    currencies,
    isLoading,
    isError: !!error,
    isLive: data?.source === 'live',
    isFallback: !data || data?.source === 'fallback',
  };
}
