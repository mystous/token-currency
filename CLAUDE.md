# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

**token-currency** — LLM API 토큰 가격을 환율 보드처럼 실시간으로 보여주는 Next.js 웹 대시보드 프로젝트. 현재는 설계 문서(spec) 및 리서치 단계이며, 구현 코드는 아직 없다.

## 저장소 구조

```
docs/
├── surveys/                      ← LLM 비용 비교 사이트 리서치 원문 (읽기 전용 참고자료)
│   ├── [C-Raw-01] ...            Claude 분석본
│   ├── [G-Raw-01] ...            Gemini 분석본
│   └── [O-Raw-01] ...            ChatGPT 분석본
└── llm-price-board-spec/         ← 대시보드 설계 명세서 (구현 시 참조)
    ├── CLAUDE.md                 ← spec 전용 가이드
    ├── package.json              ← 구현 시 사용할 의존성 정의
    ├── .env.example              ← 환경변수 템플릿
    ├── .claude/commands/         ← Phase별 빌드 슬래시 커맨드
    └── docs/
        ├── architecture/         ← 기술 스택, 타입 정의, 빌드 순서
        ├── features/             ← 4개 탭 기능 명세
        ├── api/                  ← API 라우트 명세 (fx, prices)
        ├── data/                 ← 모델·통화·클라우드·가격규칙 데이터
        └── components/           ← UI 컴포넌트 설계
```

## 핵심 설계 원칙

- 모든 가격은 **USD per 1M tokens** 기준으로 저장, 표시 시점에만 통화 변환
- 블렌디드 가격 = 입력 × 0.75 + 출력 × 0.25
- 환율은 `/api/fx` 프록시를 통해 SWR 30초 폴링, API 키 없을 때 fallback 환율로 동작
- **숨겨진 비용**(캐시 토큰, 추론/사고 토큰, 장문 할증)을 고급 계산기에서 명시적 반영

## 핵심 차별화 (Survey 기반)

- **숨겨진 비용 명시**: 캐시 토큰, 추론 토큰(1.5~5x), 장문 할증(200K/272K+)
- **크로스 클라우드 비교**: 동일 모델을 7개 프로바이더 × 5개 티어로 한 화면 비교
- **달러당 성능 지표**: $/벤치마크1점 효율 메트릭
- **한국어 최적화**: KRW 기본, 향후 한국어 토큰 세금(1.6~2.0x) 시각화

## 구현 시 기술 스택

| 레이어 | 선택 |
|--------|------|
| 프레임워크 | Next.js 14 (App Router) |
| 언어 | TypeScript |
| 스타일 | Tailwind CSS |
| 차트 | Chart.js + react-chartjs-2 |
| 서버 상태 | SWR |
| 배포 | Vercel |

## 빌드/개발 커맨드 (구현 후)

```bash
npm run dev          # 개발 서버
npm run build        # 프로덕션 빌드
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
```

## Phase별 개발 순서

1. **Phase 1** — 정적 뼈대: 타입(캐싱/추론/장문 필드), 16개 모델, 40+ 클라우드 가격, 7개 프로바이더
2. **Phase 2** — 인터랙션: 고급 CostCalculator(캐싱/추론/장문), 9항목 Compare, Chart.js
3. **Phase 3** — API 연동: 환율 프록시, OpenRouter 가격 자동 갱신, 데이터 버저닝
4. **Phase 4** — 마무리: 반응형, 다크모드, 가격 변경 감지/알림, 배포

## 파일 생성 우선순위 (의존성 순서)

1. `src/types/index.ts` → 2. `src/lib/formatters.ts` → 3. `src/lib/currencies.ts` → 4. `src/lib/models.ts` → 5. `src/lib/cloudPrices.ts` → 6. `src/app/page.tsx` → 7. 컴포넌트들
