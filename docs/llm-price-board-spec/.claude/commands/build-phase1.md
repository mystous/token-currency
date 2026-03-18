Read docs/architecture/overview.md, docs/data/models.md, docs/data/models-utils.md, docs/data/cloud-prices.md, docs/data/cloud-tiers.md, docs/data/currencies.md, docs/data/pricing-rules.md, and docs/components/layout.md.

Then implement Phase 1 of the LLM Token Price Board project:

1. Create `src/types/index.ts` with all type definitions from architecture/overview.md
   - BadgeType에 'reasoning' 포함
   - CloudBadge에 'together', 'fireworks', 'deepinfra' 포함
   - TierType에 'Priority', 'Flex' 포함
   - CostCalcOptions 인터페이스 포함
   - LLMModel에 캐싱/추론/장문 선택 필드 포함
2. Create `src/lib/formatters.ts` with formatPrice and formatUSD functions
3. Create `src/lib/currencies.ts` with BASE_CURRENCIES array
4. Create `src/lib/models.ts` with 16개 MODELS array, getBlend, getEfficiency, getMaxEfficiency, calcAdvancedCost
5. Create `src/lib/cloudPrices.ts` with 40+ CLOUD_PRICES array (7개 프로바이더)
6. Create `src/app/page.tsx` shell with tab state (board/cloud/trend/compare)
7. Create `src/components/layout/TabBar.tsx`
8. Create `src/components/layout/TickerStrip.tsx` (static data first)
9. Create `src/components/board/ModelCard.tsx` (reasoning 배지 스타일 포함)
10. Create `src/components/board/ModelGrid.tsx`
11. Create `src/components/board/CurrencySelector.tsx`
12. Create `src/components/board/CostCalculator.tsx` (기본 3필드 + 고급 옵션 접기/펼치기)
13. Create `src/components/board/BoardPage.tsx`
14. Create `src/components/cloud/CloudTable.tsx` (7개 프로바이더 배지, 5개 티어)
15. Create `src/components/cloud/CloudPage.tsx` (모델 + 티어 필터)

Use Tailwind CSS for all styling. Do not use any external UI libraries.
After each file, run `npx tsc --noEmit` to check for type errors.
