Read docs/api/fx-route.md and docs/api/prices-route.md.

Implement Phase 3 — live FX + LLM price API integration:

1. Create `src/app/api/fx/route.ts` with in-memory cache (5 min TTL) and FALLBACK_RATES
2. Create `.env.example` with OPENEXCHANGERATES_APP_ID placeholder
3. Install swr if not present: `npm install swr`
4. Create `src/hooks/useFxRates.ts` with 30s SWR polling
5. Create `src/hooks/useLLMPrices.ts` with 5min SWR polling
6. Create `src/components/layout/FxStatusBadge.tsx` with live/cache/fallback states
7. Wire useFxRates into `src/app/page.tsx` — replace hardcoded currencies
8. Wire FxStatusBadge into header area
9. Create `src/app/api/prices/route.ts` with OpenRouter API integration:
   - OpenRouter API로 실시간 가격 조회 (1시간 캐시)
   - 정적 데이터 폴백 유지
   - 가격 데이터 버저닝 (dataVersion, updatedAt, source)

Test both cases:
- With OPENEXCHANGERATES_APP_ID set in .env.local → should show "실시간 환율" badge
- Without API key → should show "기준 환율 (폴백)" badge and still work correctly

Confirm currency chips show updated rates from API response.
Confirm LLM prices update from OpenRouter when available.
