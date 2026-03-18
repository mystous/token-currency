# 개발 순서

## Phase 1 — 정적 뼈대 (목표: 2~3시간)

```
Step 1. 프로젝트 초기화
  npx create-next-app@latest llm-price-board --typescript --tailwind --app
  cd llm-price-board
  npm install swr chart.js react-chartjs-2

Step 2. 타입 및 데이터 레이어
  src/types/index.ts          ← 공통 인터페이스 (docs/architecture/overview.md 참조)
                                 CostCalcOptions, 캐싱/추론/장문 필드 포함
  src/lib/models.ts           ← 모델 마스터 데이터 (docs/data/models.md 참조)
                                 16개 모델, 캐싱/추론/장문 필드 포함
  src/lib/cloudPrices.ts      ← 클라우드 가격 (docs/data/cloud-prices.md 참조)
                                 40+ 엔트리, 7개 프로바이더
  src/lib/currencies.ts       ← 통화 목록 (docs/data/currencies.md 참조)
  src/lib/formatters.ts       ← 포맷 유틸 (docs/architecture/overview.md 참조)

Step 3. 레이아웃 컴포넌트
  src/components/layout/TabBar.tsx
  src/components/layout/TickerStrip.tsx   ← 하드코딩 데이터 우선

Step 4. Board 탭 (정적)
  src/components/board/ModelCard.tsx      ← reasoning 배지 스타일 포함
  src/components/board/ModelGrid.tsx
  src/components/board/CurrencySelector.tsx
  src/components/board/CostCalculator.tsx ← 기본 3필드 + 고급 옵션 접기/펼치기
  src/components/board/BoardPage.tsx

Step 5. Cloud 탭 (정적)
  src/components/cloud/CloudTable.tsx     ← 7개 프로바이더 배지, 5개 티어
  src/components/cloud/CloudPage.tsx      ← 모델 + 티어 필터

Step 6. 루트 페이지 조립
  src/app/page.tsx            ← 탭 상태 + 통화/단위 상태 관리
```

## Phase 2 — 인터랙션 연결 (목표: 2~3시간)

```
Step 7. 상태 전파
  - 통화 선택 → 모든 가격 컴포넌트에 전파
  - 단위 토글 (1M/1K/1) → formatters.ts 통해 변환
  - 정렬 셀렉트 → ModelGrid 정렬 로직

Step 8. CostCalculator 고급 옵션
  - 캐시 적중률 슬라이더 (0~100%)
  - 추론 토큰 배수 슬라이더 (1.0~5.0x, hasReasoning 모델만)
  - 장문 할증 자동 적용 체크박스
  - calcAdvancedCost() 유틸 함수 구현
  - hasReasoning 모델 결과 카드에 "⚠ 추론 {n}x 가정" 표시

Step 9. Trend 탭
  src/lib/priceHistory.ts             ← 결정적 시뮬레이션 함수
  src/components/trend/TrendChart.tsx ← Chart.js Line
  src/components/trend/TrendPage.tsx

Step 10. Compare 탭
  src/components/compare/CompareCards.tsx  ← 9개 비교 항목 (캐시입력가, $/벤치1점 추가)
  src/components/compare/RadarChart.tsx   ← Chart.js Radar
  src/components/compare/ComparePage.tsx
```

## Phase 3 — API 연동 (목표: 1~2시간)

```
Step 11. 환율 API 라우트
  src/app/api/fx/route.ts       ← docs/api/fx-route.md 참조
  .env.local                    ← OPENEXCHANGERATES_APP_ID 설정

Step 12. SWR 훅
  src/hooks/useFxRates.ts       ← 30초 폴링
  src/hooks/useLLMPrices.ts     ← 5분 폴링

Step 13. FxStatusBadge
  - 실시간 / 폴백 / 로딩 3가지 상태 표시
  - TickerStrip에 연결

Step 14. LLM 가격 API (OpenRouter 연동)
  src/app/api/prices/route.ts   ← OpenRouter API → 1시간 캐시
  - 가격 데이터 버저닝 (dataVersion, sourcesChecked)
  - 정적 데이터 폴백 유지

Step 15. 검증
  - API 키 있을 때: 실시간 환율 표시 확인
  - API 키 없을 때: fallback 환율로 정상 동작 확인
  - OpenRouter 연동 시 가격 자동 갱신 확인
```

## Phase 4 — 마무리 및 고급 기능 (목표: 2~3시간)

```
Step 16. 반응형
  - 모바일: grid-cols-1, 티커 가로 스크롤
  - 태블릿: grid-cols-2
  - 데스크톱: grid-cols-2 (max-w-4xl)

Step 17. 다크모드
  - Tailwind dark: 클래스 추가
  - 차트 색상 감지: matchMedia('prefers-color-scheme: dark')

Step 18. 가격 변경 감지 (선택)
  - GitHub Actions 크론 (일 1회 OpenRouter 조회)
  - 변동 감지 시 자동 PR 또는 Slack 알림
  - >5% 변동 임계값 필터링

Step 19. 배포
  vercel deploy
  환경변수 Vercel 대시보드에 등록
```

## 파일 생성 우선순위 요약

가장 먼저 만들어야 할 파일 (의존성 순서):

1. `src/types/index.ts`
2. `src/lib/formatters.ts`
3. `src/lib/currencies.ts`
4. `src/lib/models.ts`
5. `src/lib/cloudPrices.ts`
6. `src/app/page.tsx` (껍데기)
7. 나머지 컴포넌트들
