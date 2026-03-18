# LLM Token Price Board

LLM API 토큰 가격을 환율 보드처럼 실시간으로 보여주는 Next.js 웹 대시보드.

## 문서 구조

상세 설계는 `docs/` 하위 디렉토리를 읽어라.

```
docs/
├── architecture/
│   ├── overview.md        ← 기술 스택, 타입 정의, 설계 결정
│   └── build-order.md     ← 개발 순서 (Phase 1~4)
├── features/
│   ├── 01-board.md        ← 토큰 가격판 탭 (고급 CostCalculator 포함)
│   ├── 02-cloud.md        ← 클라우드 마켓플레이스 비교 탭 (7개 프로바이더, 5개 티어)
│   ├── 03-trend.md        ← 가격 트렌드 차트 탭
│   └── 04-compare.md      ← 모델 상세 비교 탭 (9개 항목, $/벤치1점 포함)
├── api/
│   ├── fx-route.md        ← 환율 API 라우트 명세
│   └── prices-route.md    ← LLM 가격 API 라우트 명세 (OpenRouter 연동, 버저닝)
├── data/
│   ├── models.md          ← LLM 모델 마스터 데이터 (16개 모델)
│   ├── models-utils.md    ← 유틸 함수, 배지 기준, calcAdvancedCost
│   ├── cloud-prices.md    ← 클라우드 마켓플레이스 가격 데이터 (40+ 엔트리)
│   ├── cloud-tiers.md     ← 티어 설명, 프로바이더별 특징
│   ├── pricing-rules.md   ← 숨겨진 비용 규칙 (캐싱, 추론, 장문, 언어세금)
│   └── currencies.md      ← 지원 통화 목록
└── components/
    ├── layout.md          ← TabBar, TickerStrip
    ├── board-components.md← ModelCard, CurrencySelector, CostCalculator
    └── cloud-trend-compare-components.md ← CloudTable, TrendChart, CompareCards
```

## 빠른 시작

```bash
npx create-next-app@latest llm-price-board --typescript --tailwind --app
cd llm-price-board
npm install swr chart.js react-chartjs-2
cp .env.example .env.local
```

## 핵심 원칙

- 모든 가격은 **USD per 1M tokens** 기준으로 저장, 표시할 때만 통화 변환
- 블렌디드 가격 = 입력 × 0.75 + 출력 × 0.25 (실제 사용 패턴 반영)
- 환율은 `/api/fx` 프록시를 통해 30초마다 SWR 폴링
- API 키 없을 때 fallback 환율로 graceful degradation

## 핵심 차별화 (Survey 기반)

- **숨겨진 비용 명시**: 캐시 토큰, 추론/사고 토큰, 장문 할증을 계산기에 포함
- **크로스 클라우드 비교**: 동일 모델을 7개 프로바이더 × 5개 티어로 한 화면에서 비교
- **달러당 성능 지표**: $/벤치마크1점 효율 메트릭으로 가성비 직관적 파악
- **한국어 최적화**: KRW 기본 통화, 향후 한국어 토큰 세금(1.6~2.0x) 시각화
