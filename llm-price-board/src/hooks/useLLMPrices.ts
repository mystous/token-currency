'use client';
import useSWR from 'swr';
import { LLMModel, CloudPrice } from '@/types';
import { MODELS } from '@/lib/models';
import { CLOUD_PRICES } from '@/lib/cloudPrices';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export function useLLMPrices() {
  const { data, isLoading } = useSWR('/api/prices', fetcher, {
    refreshInterval: 10 * 60 * 1000, // 10분 — 슬롯 주기와 일치
    revalidateOnFocus: false,
  });

  return {
    models: (data?.models ?? MODELS) as LLMModel[],
    cloudPrices: (data?.cloudPrices ?? CLOUD_PRICES) as CloudPrice[],
    cloudMeta: data?.cloudMeta as { lastScraped: string | null; totalEntries: number } | undefined,
    changes: (data?.changes ?? {}) as Record<string, number>,
    isLoading,
    source: data?.source ?? 'static',
    slot: data?.slot as string | undefined,
    updatedAt: data?.updatedAt,
  };
}
