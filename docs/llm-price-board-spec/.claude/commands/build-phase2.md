Read docs/features/03-trend.md, docs/features/04-compare.md, docs/data/pricing-rules.md, and docs/components/cloud-trend-compare-components.md.

Implement Phase 2 — interactive charts, advanced calculator, and compare tab:

1. Install dependencies if not present: `npm install chart.js react-chartjs-2`
2. Implement CostCalculator 고급 옵션:
   - 캐시 적중률 슬라이더 (0~100%)
   - 추론 토큰 배수 슬라이더 (1.0~5.0x, hasReasoning 모델만 적용)
   - 장문 할증 자동 적용 체크박스
   - calcAdvancedCost() 유틸 함수 연결
   - hasReasoning 모델 결과 카드에 "⚠ 추론 {n}x 가정" 표시
3. Create `src/lib/priceHistory.ts` with genHistory and getMonthLabels functions (deterministic simulation, no Math.random)
4. Create `src/components/trend/TrendChart.tsx` using Chart.js Line chart
5. Create `src/components/trend/TrendPage.tsx` with model selects and range select
6. Create `src/components/compare/CompareCards.tsx` with 9-row comparison:
   - 기존 7개 + 캐시 입력가 + $/벤치1점 추가
   - getCachedInput(), getCostPerBench() 헬퍼 함수 구현
7. Create `src/components/compare/RadarChart.tsx` using Chart.js Radar chart with 6 axes
8. Create `src/components/compare/ComparePage.tsx`
9. Wire all pages into `src/app/page.tsx`
10. Verify unit toggle (1M/1K/1) and sort select update all cards in real time
11. Verify CostCalculator recalculates on every input change (기본 + 고급 옵션)

Run `npm run dev` and confirm all 4 tabs render without console errors.
