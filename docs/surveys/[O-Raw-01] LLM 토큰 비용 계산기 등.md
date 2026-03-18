# LLM 토큰 비용 계산기 및 비용 추정 도구 조사 보고서

## Executive Summary

본 보고서는 **2026-03-18 (Asia/Seoul)** 기준으로, “LLM 토큰 비용 계산기(또는 비용 추정 도구)”의 **공식 요금 체계(토큰·단가·무료 한도·입력/출력 구분·캐싱·장문 프롬프트 할증·추론/사고 토큰 과금 등)**와, 웹에 존재하는 **토큰 계산기/비용 추정기**의 기능을 폭넓게 수집·분류·비교·분석했다. 핵심 결론은 다음과 같다. citeturn18search3turn12view5turn22view3turn20search6turn21view3

첫째, 주요 제공사 API 요금은 대체로 **“1M(백만) 토큰당 과금”**을 기본 단위로 하되, 실제 비용은 “입력/출력”만으로 끝나지 않는다. OpenAI는 **캐시된 입력(cached input)**을 별도 단가로 두고, 일부 모델은 **장문(대규모 컨텍스트)에서 입력·출력 단가가 상승**하며, **보이지 않는 reasoning tokens가 출력 토큰으로 과금**되는 점이 비용 추정 오차의 대표 원인이다. citeturn20search6turn18search6turn18search3

둘째, Anthropic은 모델별로 **Base input / Output** 외에 **Prompt caching(Write/Read)** 단가가 명시되어 있고, “extended thinking” 사용 시 **내부 thinking 토큰이 출력 토큰(과금 대상)**으로 잡히며, 표시(visible) 토큰과 **청구(billed) 토큰이 일치하지 않을 수 있음을 명확히 문서화**한다. 또한 토큰 카운팅 엔드포인트는 “사전 추정”에 유용하지만 **소량의 오차 가능(estimate)**을 명시한다. citeturn12view5turn21view2turn20search16turn32view0

셋째, Google Gemini Developer API는 **Free Tier vs Paid Tier**를 표로 제공하고, **thinking tokens 포함(output), context caching 비용(및 저장 비용), Search/Maps grounding 추가 과금**처럼 “토큰 단가 + 부가 기능 과금” 구조가 뚜렷하다. 또한 Vertex AI의 `countTokens`는 특히 멀티모달에서 **추정치(estimate)**이며, 최종 과금 토큰은 실행 후 `usage_metadata`로 확인해야 한다고 안내한다. citeturn22view3turn21view3

넷째, 웹상의 계산기는 크게 (1) **공식 토크나이저/카운트 API 기반(정확도 높음)**, (2) **브라우저 로컬 토크나이징(정확도 높을 수 있으나 모델 커버리지·업데이트가 관건)**, (3) **단어/문자 기반 근사(정확도 낮음, 특히 한국어)**, (4) **가격 DB/비교(업데이트 주기·출처 투명성이 핵심)**로 분화된다. 예를 들어 Price Per Token은 “공식 제공사 API 및 OpenRouter 기반으로 매일 업데이트”를 표방하지만, 일부 사이트는 “가격이 바뀌었을 수 있음”을 경고한다. citeturn11view1turn16view0turn12view2turn11view10

결론적으로, “범용 토큰 비용 계산기”를 제대로 만들려면 **(a) 모델별 토큰화 정확도(모델별 토크나이저/메시지 스키마 고려), (b) 가격 데이터의 신뢰 가능한 자동 업데이트, (c) 추론/사고 토큰·장문 할증·캐싱·도구 호출 과금까지 포함한 계산 엔진**이 모두 필요하다. 본 보고서 부록에는 공식 요금 비교표, 도구 기능 비교표, 개선 로드맵(타임라인), 샘플 UI 흐름 및 API 스펙, 시나리오별 비용 비교 차트를 포함했다. citeturn20search6turn12view5turn22view3turn21view4turn21view3

## 연구 범위와 방법론

본 연구는 “토큰 비용 계산기/비용 추정 도구”를 다음 3개 범주로 정의했다: (1) **토큰 수를 산출**하는 도구(토크나이저/카운트 API 포함), (2) 토큰 수를 바탕으로 **비용을 산출**하는 도구(단가 적용), (3) 모델·엔드포인트별 **가격 비교/가격 DB**(실무에서 계산기의 가격 소스로 사용 가능). 토큰 자체의 정의 및 언어별 차이는 제공사 공식 문서를 우선으로 인용했다. citeturn21view1turn21view0

데이터 수집은 (a) 제공사 **공식 요금/문서 페이지(한국어 제공 시 한국어 우선)**, (b) 원문 기술문서(예: 토크나이저/카운트 API), (c) 실제 웹 계산기 서비스 페이지(기능 설명·입력/출력 형식·정확성/한계 고지)를 중심으로 수행했다. 토큰화 라이브러리 권고는 공식/준공식 문서(예: tiktoken) 및 널리 쓰이는 표준 라이브러리 문서를 근거로 했다. citeturn21view4turn21view3turn14search6

한계도 명시한다. 일부 사이트는 **로그인 필요(예: 특정 Llama API 문서)** 또는 **동적 렌더링/차단**으로 인해 본 도구 환경에서 페이지 본문을 완전 수집하지 못했다. 이런 경우, 공식적으로 접근 가능한 상위 페이지(예: 개발자 포털 공지)와, 대체로 재현 가능한 2차 공식 소스(예: 클라우드 호스팅 사업자 공식 가격표)로 보완했다. citeturn23view0turn29view2

## 제공사별 토큰 요금 구조

**OpenAI**의 요금 구조는 “1M 토큰당 단가”가 기본이며, **입력(input)·캐시된 입력(cached input)·출력(output)**이 분리되어 표기된다. 예를 들어 GPT-5.4는 입력 $2.50/1M, cached input $0.25/1M, 출력 $15.00/1M으로 제시된다. citeturn18search3turn5view1 또한 일부 대형 컨텍스트 모델은 **입력 토큰이 특정 임계치를 초과하면(예: >272K input tokens)** 입력 2배, 출력 1.5배 등 **장문 할증**이 적용될 수 있다. citeturn18search6turn20search6 비용 추정에서 특히 중요한 “함정”은 **reasoning tokens가 API 응답에서는 보이지 않을 수 있지만, 컨텍스트를 차지하고 출력 토큰으로 과금**된다는 점이다. citeturn20search6turn20search10 또한 일부 모델/모달리티에서는 “text output tokens include model reasoning tokens”처럼 **출력 토큰 집계에 추론 토큰이 포함**됨이 요금 페이지에 명시되어 있다. citeturn20search2

**Anthropic**은 모델별로 **Base Input / Output** 단가 외에 **Prompt caching(Write/Read)** 단가를 명시적으로 제공한다. 예컨대 Opus 4.6은 Input $5/MTok, Output $25/MTok, Cache write $6.25/MTok, Cache read $0.50/MTok이며, Sonnet 4.6은 Input $3/MTok, Output $15/MTok, Cache write $3.75/MTok, Cache read $0.30/MTok 등으로 안내된다. citeturn12view3turn12view5 또한 토큰 카운팅(사전 계산) 기능을 공식 제공하며, 이 기능은 **ZDR(Zero Data Retention) 적용 가능** 및 **구조화 입력(시스템 프롬프트/도구/이미지/PDF) 지원**, 다만 **토큰 카운트는 추정치(estimate)**일 수 있음을 명시한다. citeturn32view0turn20search16 비용 관점에서 실무에 치명적인 포인트는 “extended thinking”에서 **내부 thinking 토큰이 출력 토큰으로 청구되며**, 표시되는 thinking(visible)과 **청구되는 thinking(billed)이 다를 수 있다**는 점이다. citeturn21view2turn20search1 그리고 Claude Opus 4.6 등은 **200K 초과 입력에서 프리미엄 단가**가 적용될 수 있음을 공식 공지에서 밝히고 있다. citeturn0search1turn20search12

**Google(Gemini Developer API)**는 모델별로 **Free Tier / Paid Tier**를 표로 제공하는 것이 특징이다. 예를 들어 Gemini 2.5 Flash는 Free Tier에서 입력·출력(“including thinking tokens”)이 free of charge로 제시되고, Paid Tier에서는 입력 $0.30/1M(텍스트/이미지/비디오), 출력 $2.50/1M, context caching $0.03/1M 및 저장 비용(예: $1.00/1,000,000 tokens per hour) 등이 명시된다. citeturn22view1turn22view3 Gemini 2.5 Flash-Lite 역시 Paid Tier 단가(입력 $0.10/1M, 출력 $0.40/1M 등)와 더불어 caching·grounding 과금이 함께 제시된다. citeturn22view3turn22view4 또한 모델·기능에 따라 **이미지 입력을 토큰으로 환산(예: 560 tokens)**하거나, **Google Search grounding/Maps grounding**에 대해 RPD(요청/일) 무료 구간과 이후 단가(예: $35/1,000 grounded prompts 등)를 병기하는 등 “토큰 단가 + 기능별 과금”을 한 페이지에서 통합적으로 보여준다. citeturn22view0turn22view3turn19view4

**Meta(Llama 계열)**는 “open-weight 모델 배포”와 “호스팅 사업자별 API 과금”이 혼재되어 토큰 비용을 한 장의 ‘Meta 공식 가격표’로 환원하기 어렵다. 개발자 포털에서는 Llama API가 **미국 개발자 대상 limited preview에서 무료 제공**임을 공개적으로 안내하지만, 상용 토큰 단가를 여기서 직접 확인하기는 어렵다. citeturn23view0 따라서 실무에서는 Llama를 **특정 엔드포인트(AWS Bedrock, Azure 등)에서 호출**하는 경우가 많고, 그 가격표가 사실상 “토큰 비용의 공식 출처” 역할을 한다. 예를 들어 entity["organization","Amazon Web Services","cloud provider"]의 Amazon Bedrock 가격표에서는 Meta Llama 2 Chat(13B)의 입력 $0.75/1M, 출력 $1.00/1M 등처럼 **입력/출력 토큰 단가가 명시**되어 있으며, 계산 예시까지 제공된다. citeturn29view2turn29view1

## 토큰 계산기·비용 추정 도구 현황

웹 상 도구들은 “정확한 토큰화”와 “최신 단가 반영”이라는 두 축에서 품질이 갈린다. 정확한 토큰화는 (a) **공식 토크나이저/카운트 API 사용**, 또는 (b) **브라우저 로컬에서 공식 토크나이저를 실행**하는 방식이 강점이며, 단어·문자 기반 근사는 특히 **한국어/비영어 텍스트에서 오차가 커질 가능성**이 제공사 문서에서도 경고된다. citeturn21view1turn12view2turn11view10

가격(단가) 최신성은 더 까다롭다. 일부 사이트는 “가격이 바뀌었을 수 있음”을 명시하고, 일부는 “공식 제공사 API 및 OpenRouter를 통해 매일 갱신” 등을 표방한다. 특히 가격표가 빈번히 바뀌는 2025~2026 구간에서는, **업데이트 주기·출처·버전(적용 날짜)**를 표시하지 않는 계산기는 신뢰도가 급격히 떨어진다. citeturn16view0turn11view1

본 보고서는 도구를 (1) **가격 DB/모델 비교형**, (2) **토큰+비용 계산기형**, (3) **토큰 카운터형(토큰화 시각화 포함)**, (4) **공식 토큰 카운팅 엔드포인트/문서형**으로 분류했으며, 상세 목록과 기능 비교는 부록 표에 정리했다. citeturn11view1turn12view6turn11view11turn32view0

## 작동 방식 분석과 구현 제안

토큰 비용 계산기의 핵심 구성요소는 “토큰화 → 단가 매핑 → 비용 산식 → 부가 기능 과금(캐싱/도구/장문/추론 토큰)”의 파이프라인이다. 토큰화는 모델/제공사별로 다르며, OpenAI 계열은 tiktoken(BPE)을 공식적으로 제공하고, 평균적으로 “토큰≈4바이트” 등 성질을 설명한다. citeturn21view4turn21view1 Llama 계열은 SentencePiece 기반 BPE 토크나이저로 설명되며(모델별 차이는 존재), Hugging Face Transformer 토크나이저를 통해 실무적으로 토큰화가 가능하다. citeturn21view5turn14search6

정확한 비용 추정이 어려운 이유는 “보이는 텍스트”와 “과금 토큰”이 항상 일치하지 않기 때문이다. OpenAI는 reasoning tokens가 보이지 않아도 **출력 토큰으로 과금**된다고 명시한다. citeturn20search6turn20search10 Anthropic은 extended thinking에서 “billed output tokens”와 “visible tokens”를 구분하고, 청구는 full thinking process 기준임을 명확히 한다. citeturn21view2turn20search1 Google도 thinking tokens가 output에 포함됨을 가격표에 직접 표기한다. citeturn22view1turn22view3 또한 세 제공사 모두 장문(대규모 컨텍스트)에서 **입력 토큰 기준 임계치(예: 200k, 272k 등)**를 넘으면 단가가 상승할 수 있어, “평균 단가”로만 계산하는 도구는 대형 문서·대화 이력 기반 작업에서 과소추정 위험이 있다. citeturn18search6turn22view0turn20search12

### 직접 만들기 제안(범용 계산기)

**필수 기능**은 (1) 제공사/모델/티어/지역 선택, (2) 구조화 메시지 입력(시스템·유저·도구 결과·첨부 포함)과 토큰 산출, (3) 입력/출력/캐시/장문 할증/추론·사고 토큰 옵션을 포함한 비용 산출, (4) 가격 데이터의 출처·적용일·버전 표기, (5) CSV/JSON 내보내기 및 “가정(assumption)” 로그다. 특히 Anthropic의 토큰 카운팅 엔드포인트는 구조화 입력을 그대로 받아 사전 토큰을 반환하지만 추정치일 수 있다는 점, 그리고 ZDR 가능성은 개인정보/보안 설계의 중요한 근거가 된다. citeturn32view0turn20search16 Google의 Vertex `countTokens`는 멀티모달에서 추정치이며 최종 과금 토큰은 실행 후 `usage_metadata`라는 점을 제품 UX에서 반드시 드러내야 한다. citeturn21view3

**선택 기능**으로는 (a) 다중 모델 견적 비교(동일 입력/출력 가정), (b) 캐싱 전략 시뮬레이션(Write/Read, TTL), (c) “추론/사고 토큰 비율”을 경험적으로 캘리브레이션(예: 최근 100건의 usage 메타데이터로 평균 multiplier 산출), (d) Google grounding·OpenAI/Anthropic 도구 호출(line item) 비용 포함, (e) 팀·프로젝트별 예산 알림이 실효성이 높다. citeturn22view3turn12view5turn20search6turn20search2

**권장 토큰화/카운팅 전략**은 제공사별로 다르게 잡는 것이 안전하다. OpenAI는 tiktoken(공식 BPE)로 로컬 계산을 제공하되, reasoning tokens는 사전 추정이 어려우므로 “가정치(예: output_visible × k)”를 옵션화하고 사후 usage 기반으로 보정하는 접근이 합리적이다. citeturn21view4turn20search6 Anthropic은 로컬 토크나이저의 정확도가 모델 세대에 따라 논쟁이 있어(예: 일부 관측 도구에서 ‘정확하지 않을 수 있다’는 코멘트), 사전 추정은 공식 count_tokens 엔드포인트 활용이 보수적이며, 비용은 thinking 토큰 포함을 전제로 해야 한다. citeturn15search19turn32view0turn21view2 Google은 Developer API/Vertex API의 countTokens 및 SDK 내장 토크나이저를 병행하되, 멀티모달은 “추정치”로 명시하는 것이 필수다. citeturn21view3

**데이터 소스 및 업데이트 전략**은 “공식 가격 페이지 스냅샷 + 변경 감지 + 검증(리그레션 테스트)”가 권장된다. 예를 들어 Price Per Token처럼 업데이트 주기(일간)와 소스(공식 제공사 + OpenRouter)를 공개하는 방식은 신뢰도를 높인다. citeturn11view1 반대로 “가격이 바뀌었을 수 있음”만 남기면(경고는 되지만) 제품 신뢰가 떨어지므로, 최소한 “마지막 업데이트 시각/적용일”을 자동 표기하는 편이 좋다. citeturn16view0

**프라이버시/보안**은 “사용자 프롬프트가 서버에 남는가”가 관건이다. 브라우저 로컬 처리(예: ‘텍스트가 디바이스 밖으로 나가지 않는다’고 명시하는 도구)는 민감한 프롬프트를 다루는 사용자에게 설득력이 있으며, 서버형 카운트 API를 쓸 경우에도 ZDR·보존정책·로그 마스킹을 UX에 드러내야 한다. citeturn12view2turn32view0

### 기존 도구 개선 방향

개선안은 “정확도 리스크를 줄이는 기능”을 상위에 두는 것이 일반적으로 ROI가 높다. 특히 (1) **추론/사고 토큰 반영(보이지 않는 output 과금)**, (2) **장문 할증(>200k/>272k) 자동 적용**, (3) **캐싱(Write/Read, 저장비용/TTL) 계산**, (4) **구조화 메시지 스키마(도구·첨부 포함) 토큰화**, (5) **가격 데이터의 출처·적용일·변경 이력 제공**이 핵심이다. 이 5개는 실제 청구액과 사전 예측치의 오차를 줄이는 직접 레버이며, 제공사 문서에서 모두 “과금 토큰의 비가시성 / 장문 단가 / 캐싱”을 명시하고 있기 때문이다. citeturn20search6turn21view2turn22view0turn12view5turn22view3

구현 난이도를 거칠게 분해하면, “표시/UX 개선(업데이트 시각·가정표시·CSV export)”은 낮음, “가격 스크래핑+변경감지+검증 파이프라인”은 중간, “모델별 토크나이저/메시지 스키마 완전 호환 + 멀티모달 토큰 추정/정합성 테스트”는 높음에 해당하며, 우선순위는 **‘비용 오차를 크게 줄이는 항목(1~3)’ → ‘입력 형식 범용화(4)’ → ‘가격 데이터 거버넌스(5)’** 순이 권장된다. citeturn21view3turn32view0turn21view4turn11view1

## 부록: 비교 표·로드맵·UI/API 스펙·시나리오 차트

**부록 A. 주요 제공사 공식 요금/문서 링크 및 구조 요약(발췌)**  
(표의 URL은 인라인 코드로 표기)

| 제공사 | 공식 링크(우선) | 요금 단위/구조 핵심 | 무료/할인·주의사항(핵심) |
|---|---|---|---|
| OpenAI | `https://openai.com/api/pricing/` citeturn18search3 / `https://developers.openai.com/api/docs/pricing/` citeturn5view1 | 1M tokens 기준. input / cached input / output 분리. Standard/Batch/Flex/Priority 및 short/long context 구분 존재. citeturn5view1turn18search3 | reasoning tokens가 **보이지 않아도 output으로 과금**. 장문(>272K input) 할증(2x input, 1.5x output 등) 가능. citeturn20search6turn18search6 |
| Anthropic | `https://platform.claude.com/docs/en/about-claude/pricing` citeturn12view5 / `https://claude.com/pricing` citeturn12view3 | 1M tokens(MTok) 기준. base input/output + prompt caching(write/read) 단가 명시. batch 요금 별도 표기. citeturn12view5turn12view3 | extended thinking의 thinking tokens는 output 과금. token counting endpoint는 estimate일 수 있음. 200k 초과 장문 프리미엄 가능. citeturn21view2turn20search16turn0search1 |
| Google (Gemini Developer API) | `https://ai.google.dev/gemini-api/docs/pricing` citeturn22view3 / 토큰 개념 `https://ai.google.dev/gemini-api/docs/tokens` citeturn21view0 | 모델별 Free Tier vs Paid Tier 표. output에 thinking tokens 포함 표기. context caching 및 storage 비용, grounding(Search/Maps) 추가 과금 포함. citeturn22view0turn22view3 | Free Tier 존재(쿼터/모델별 상이). Search/Maps grounding은 무료 구간(RPD) 후 별도 과금. citeturn22view1turn19view4 |
| Google (Vertex AI) | `https://cloud.google.com/vertex-ai/generative-ai/pricing` citeturn13search7 / `countTokens` 안내 `https://docs.cloud.google.com/vertex-ai/generative-ai/docs/multimodal/get-token-count` citeturn21view3 | Gemini와 별도 가격 체계(“Vertex 가격은 별도 페이지 참고” 고지). countTokens는 prompt 토큰 산출 지원. citeturn19view2turn21view3 | 멀티모달 countTokens는 **추정치**이며 최종 과금 토큰은 실행 후 `usage_metadata`로 확인. citeturn21view3 |
| Meta (Llama) | Llama API 안내 `https://developers.meta.com/ai/` citeturn23view0 | “Meta 단일 가격표”로 통합되기 어렵고, 호스팅 사업자별(클라우드/마켓플레이스)로 토큰 단가가 결정되는 경우가 많음. citeturn23view0turn29view2 | Llama API는 US 개발자 대상 limited preview에서 무료로 안내. citeturn23view0 |
| (참고) AWS Bedrock에서 Meta Llama | `https://aws.amazon.com/bedrock/pricing/` citeturn29view2 | 입력/출력 1M 토큰 단가 제공(예: Llama 2 Chat 13B). 모델별/지역별 상이. citeturn29view2turn29view1 | “Meta 모델 호출”의 실무적 가격 출처로 자주 사용(단, 이는 AWS 가격). citeturn29view2 |

**부록 B. 온라인 ‘토큰 계산기/비용 추정기’ 도구 목록 및 기능 비교(요약 표)**  
(요청사항에 따라 URL 포함, “정확성/한계”는 사이트의 명시·구현 방식 기반 요약)

| 도구/사이트명 | URL | 제공 기능 | 지원 모델/제공사(예시) | 입력값 요구사항 | 출력 형식 | 정확성/한계(핵심) |
|---|---|---|---|---|---|---|
| OpenAI Tokenizer (공식) | `https://platform.openai.com/tokenizer` citeturn1search10 | 텍스트 토큰화/토큰 수 | OpenAI 계열 추정 | 텍스트 붙여넣기 | 토큰 수(시각화는 UI 의존) | “비용”은 직접 계산해야 함(단가 데이터 별도). citeturn1search10turn18search3 |
| Claude Token counting (공식 엔드포인트) | `https://platform.claude.com/docs/ko/build-with-claude/token-counting` citeturn32view0 | 메시지 토큰 사전 카운트 | Claude 활성 모델 | system/messages 구조화 입력 | `input_tokens` 반환 | estimate일 수 있음. ZDR 가능. citeturn32view0 |
| Google Gemini 가격/토큰 문서(공식) | `https://ai.google.dev/gemini-api/docs/pricing` citeturn22view3 | 단가표(Free/Paid), 기능별 과금 | Gemini 계열 | 모델별 표 참조 | 가격표 | 비용 계산기는 별도 구현 필요. citeturn22view3 |
| Vertex AI Count Tokens API(공식) | `https://docs.cloud.google.com/vertex-ai/generative-ai/docs/multimodal/get-token-count` citeturn21view3 | prompt 토큰 추정 | Vertex 지원 모델 | API 요청(모델별 schema) | `total_tokens` 등 | 멀티모달은 estimate; 최종 과금은 `usage_metadata`. citeturn21view3 |
| entity["company","Price Per Token","llm pricing database"] | `https://pricepertoken.com/` citeturn11view1 | 모델 가격 DB/비교, 토큰 카운터 페이지 | 483+ 모델 추적 표방 | 텍스트 입력(도구별) | 가격표/비교/토큰 | “공식 제공사 API 및 OpenRouter”로 일간 업데이트 표방. citeturn11view1 |
| entity["company","GPT for Work","productivity tools"] 계산기 | `https://gptforwork.com/tools/openai-chatgpt-api-pricing-calculator` citeturn11view2 | 토큰/단어/문자 기반 비용 추정 | OpenAI/Anthropic/Google 등 다수 표기 | input/output tokens(또는 words) + 호출 횟수 | 비용(총액) | 토큰 자체는 사용자가 입력(텍스트 토큰화 내장 여부 불명). citeturn11view2 |
| token-calculator.net | `https://token-calculator.net/` citeturn1search1 | 토큰+API 비용 계산 | GPT/Claude/Gemini 등 표기 | 텍스트/토큰/캐시 등 | 비용/토큰 | “Accurate BPE tokenizer” 등 주장(구현·검증 투명성 확인 필요). citeturn1search1 |
| entity["company","runcell","developer tools"] Token Counter | `https://www.runcell.dev/tool/token-counter` citeturn12view2 | 실시간 카운팅, 모델 한도 비교, 비용 추정 | GPT/Claude/Gemini/Llama 등 20+ | 텍스트 입력 + 모델 선택 | 토큰 수/비용/한도 | “공식 토크나이저(tiktoken 등)·브라우저 로컬 처리” 주장. citeturn12view2turn21view4 |
| entity["company","Cost Goat","pricing calculator"] (OpenAI) | `https://costgoat.com/pricing/openai-api` citeturn11view6 | 모델별 비용(토큰/요청/월), 티어 비교 | OpenAI 텍스트/챗 모델 다수 | 사용량 가정 입력 | 비용(월/요청) | 티어(예: Batch/Flex/Standard/Priority) 비교를 표방. citeturn11view6turn5view1 |
| entity["company","Cost Goat","pricing calculator"] (Claude) | `https://costgoat.com/pricing/claude-api` citeturn11view7 | Claude 월비용/절감(캐싱/배치) 가이드 | Claude 계열 | 사용량 가정 | 비용/가이드 | 월비용 구간 등 가이드 성격(정확 계산은 입력 가정에 의존). citeturn11view7turn12view5 |
| entity["organization","Jform","online form platform"] AI 토큰 계산기 | `https://www.jform.co.kr/ai/token-calculator/` citeturn11view8 | 플랫폼/모델 선택 후 토큰 추정 | OpenAI, Gemini 언급 | 프롬프트 텍스트 + 요청 수 | 토큰 추정치 | “비용”보다 “토큰 추정” 중심, 세부 토크나이저 근거는 확인 필요. citeturn11view8 |
| 에이정 토큰 계산기(한국어) | `https://blog.aijeong.com/token-calculator` citeturn11view4 | 토큰+비용 “실시간 계산” 표방, 모델 선택 | GPT/Claude/Gemini/Perplexity 등 | 텍스트 + (횟수) | 토큰/비용(단가 표시) | “한국어 특성 고려 추정 알고리즘, 최신 가격 반영” 주장(검증/업데이트 정책 확인 필요). citeturn11view9turn11view4 |
| prompts.ai(한국어 글/간이 계산) | `https://www.prompts.ai/ko/blog/ai-token-cost-calculator-simple.html` citeturn11view10 | 단순 비용 추정(FAQ) | GPT-3.5/GPT-4 예시 | 단어/토큰 수 입력 | USD 비용 | “1단어: 1.33토큰” 근사 사용 명시 → 한국어/장문/메시지 오버헤드에 취약. citeturn11view10turn21view1 |
| miniwebtool AI 토큰 카운터 | `https://miniwebtool.com/ko/ai-%ED%86%A0%ED%81%B0-%EC%B9%B4%EC%9A%B4%ED%84%B0/` citeturn11view11 | 토큰 추정 + 시각화 + 통계 | GPT/Claude/Gemini/Llama 등 언급 | 텍스트 입력 | 토큰/단어/문장/시각화 | “즉시 추정” 위주(공식 토크나이저 사용 여부 확인 필요). citeturn11view11 |
| llm-prices.com | `https://www.llm-prices.com/` citeturn11view0 | 모델 가격표(간단) | 다수 모델 | 선택 | 가격표 | “View source on GitHub” 제공(업데이트 파이프라인 확인 지점). citeturn11view0 |
| entity["company","LLMsPriceCalculator.com","llm pricing tool"] | `https://llmspricecalculator.com/` citeturn16view0 | 토큰 수·단가 입력 기반 총비용 | 모델 가격 리스트 포함 | input/output tokens + 단가 | 총비용 | “Prices may have changed” 경고(업데이트 신뢰성 점검 필요). citeturn16view0 |
| llmpricingcalculator.com | `https://llmpricingcalculator.com/` citeturn12view6 | 모델 필터·비용 계산·비교 | OpenAI/Anthropic/Google/Llama(AWS) 등 | input/output tokens + call 수 | 가격표/1회/총액 | 다중 제공사 비교형(가격 출처·적용일 표시가 관건). citeturn12view6 |
| ClaudeTokenizer.com | `https://www.claudetokenizer.com/` citeturn15search20 | Claude 토큰 카운트, 파일 업로드 | Claude 최신 모델 언급 | 텍스트/파일 | 토큰/문자 | “데이터 저장하지 않음” 주장(프라이버시), 비용 계산은 별도. citeturn15search20 |

**부록 C. 개선 로드맵(타임라인, 예시)**  
(아래 로드맵은 “무특정 사용자” 기준 MVP→고도화 순서)

```mermaid
gantt
    title 범용 LLM 토큰/비용 계산기 개선 로드맵(예시)
    dateFormat  YYYY-MM-DD
    section MVP
    가격 데이터 스키마/버전/출처 표기 :done, 2026-03-18, 10d
    기본 비용 산식(입력/출력/캐시) :active, 2026-03-28, 14d
    section 정확도 강화
    추론/사고 토큰 옵션(멀티플라이어) : 2026-04-11, 14d
    장문 임계치(200k/272k) 자동 적용 : 2026-04-11, 14d
    section 기능 확장
    캐싱(Write/Read/Storage) 시뮬레이터 : 2026-04-25, 21d
    도구/그라운딩 비용(검색 등) 포함 : 2026-04-25, 21d
    section 제품화
    팀/프로젝트 예산·알림·내보내기 : 2026-05-16, 21d
    usage 메타데이터 기반 자동 보정 : 2026-05-16, 28d
```

(로드맵의 설계 근거: 장문 할증, reasoning/thinking 과금, 캐싱·그라운딩의 별도 과금이 공식 문서에 명시됨.) citeturn18search6turn22view0turn20search6turn21view2turn22view3

**부록 D. 샘플 계산기 UX 흐름(mermaid)**

```mermaid
flowchart TD
  A[모델 선택: 제공사/모델/티어/지역] --> B[입력 작성: 시스템/유저/도구/첨부]
  B --> C[출력 가정: 목표 출력 토큰/사고 토큰 옵션]
  C --> D[옵션: 캐싱/장문 임계치/그라운딩]
  D --> E[결과: 토큰 수/비용 breakdown/월간 환산]
  E --> F[내보내기: CSV/JSON + 가정 로그]
```

(UX 설계 근거: 구조화 입력 지원, 사고 토큰 과금, 멀티모달 토큰 추정치 등 “가정이 필요한 부분”을 단계적으로 드러내야 함.) citeturn32view0turn21view2turn21view3turn20search6

**부록 E. 샘플 계산기 API 스펙(예시, 표)**

| API | Method | 요청(요지) | 응답(요지) | 비고 |
|---|---|---|---|---|
| `/v1/models` | GET | provider 필터 | 모델 목록, 컨텍스트/모달리티 메타 | 가격과 분리(모델 생애주기 대응) |
| `/v1/pricing` | GET | provider/model/tier/date | 단가(입력/출력/캐시/장문) + 적용일 | 가격 출처 URL·스냅샷 해시 포함 |
| `/v1/tokens:count` | POST | messages(구조화) + provider/model | input_tokens, (추정오차 플래그) | Anthropic/Vertex는 공식 엔드포인트 연동 가능(추정치 고지) citeturn32view0turn21view3 |
| `/v1/cost:estimate` | POST | input_tokens/output_tokens + 옵션 | line-item 비용(입력/출력/캐시/부가기능) | reasoning/thinking multiplier 옵션 제공 citeturn20search6turn21view2 |
| `/v1/usage:calibrate` | POST | 최근 usage 샘플(익명화) | multiplier 추천치/분포 | 개인정보 최소화(로컬 집계 우선) |

**부록 F. 사용 사례별 비용 예시 및 비교(가정 포함)**  
가정: (1) 비용 = (input_tokens×input_rate + output_tokens×output_rate)/1,000,000, (2) 캐싱/그라운딩/도구 비용 제외(“순수 토큰 단가 비교”), (3) Gemini Free Tier는 ‘비교 목적’상 Paid Tier 단가로 환산(단, 실제로는 free of charge 구간이 존재). citeturn18search3turn12view3turn22view3turn29view2

| 시나리오 | 토큰 가정 | OpenAI GPT-5.4 | OpenAI GPT-5.4 mini | Claude Sonnet 4.6 | Gemini 2.5 Flash-Lite | Gemini 2.5 Flash | Llama 2 Chat 13B (AWS Bedrock) |
|---|---:|---:|---:|---:|---:|---:|---:|
| 챗봇 1일 1만 토큰 | in 7k / out 3k | $0.0625/일 | $0.0188/일 | $0.0660/일 | $0.0019/일 | $0.0096/일 | $0.0083/일 |
| 문서 요약 1000문장 | in 30k / out 3k | $0.1200/회 | $0.0360/회 | $0.1350/회 | $0.0042/회 | $0.0165/회 | $0.0255/회 |
| 고사용량(참고) | in 700k / out 300k | $6.25/일 | $1.875/일 | $6.60/일 | $0.19/일 | $0.96/일 | $0.825/일 |

(단가 출처: OpenAI 가격표/문서, Anthropic 가격표, Google Gemini 가격표, AWS Bedrock의 Meta(Llama) 가격표.) citeturn18search3turn5view1turn12view3turn22view3turn29view2

**부록 G. 표준 시나리오별 비용 비교 차트(mermaid)**  
(위 표의 숫자 사용)

```mermaid
xychart-beta
    title "표준 시나리오별 토큰 비용 비교(USD, 캐싱/부가기능 제외)"
    x-axis ["Chat 10k/day", "Summary 30k+3k", "Scale 1M/day"]
    y-axis "USD" 0 --> 210
    bar "OpenAI GPT-5.4" [0.0625, 0.1200, 6.25]
    bar "OpenAI GPT-5.4 mini" [0.0188, 0.0360, 1.875]
    bar "Claude Sonnet 4.6" [0.0660, 0.1350, 6.60]
    bar "Gemini 2.5 Flash-Lite" [0.0019, 0.0042, 0.19]
    bar "Gemini 2.5 Flash" [0.0096, 0.0165, 0.96]
    bar "Llama 2 Chat 13B (Bedrock)" [0.0083, 0.0255, 0.825]
```

(차트 주의: 실제 청구액은 reasoning/thinking 토큰, 장문 할증, 캐싱, 그라운딩/도구 호출 비용에 의해 크게 달라질 수 있음.) citeturn20search6turn21view2turn22view0turn22view3turn12view5