# **대규모 언어 모델 비용 분석 플랫폼의 기능적 메커니즘과 한국어 특화 비용 지능 솔루션의 설계 전략**

인공지능 기술의 급격한 발전과 더불어 대규모 언어 모델(LLM)은 기업의 핵심 인프라로 자리 잡았으며, 이에 따라 모델 선택의 기준이 단순한 성능을 넘어 경제적 효율성으로 확장되고 있다. 초기 실험 단계에서는 성능 위주의 접근이 주를 이루었으나, 실제 서비스에 도입되는 단계에서는 토큰당 비용, 응답 속도, 그리고 모델 유지 보수 비용이 사업의 수익성을 결정짓는 핵심 변수가 된다. 현재 시장에는 수많은 LLM 공급자가 존재하며, 각 공급자는 모델의 크기, 추론 능력, 컨텍스트 윈도우의 길이에 따라 복잡한 가격 체계를 제시하고 있다. 이러한 복잡성은 개발자와 기업 의사결정권자들에게 비용 예측의 어려움을 가중시키며, 이를 해결하기 위한 비용 비교 사이트와 계산 도구들이 등장하게 된 배경이 된다.

## **글로벌 LLM 비용 비교 플랫폼의 현황 및 작동 원리**

현재 웹상에서 접근 가능한 주요 비용 비교 플랫폼들은 단순히 가격표를 나열하는 수준을 넘어, 사용자의 예상 사용량을 기반으로 한 시뮬레이션과 성능 대비 가치(Value for Money)를 분석하는 고도화된 기능을 제공하고 있다. 이러한 사이트들의 작동 방식은 크게 데이터 수집, 비용 계산 엔진, 그리고 사용자 인터페이스를 통한 시뮬레이션의 세 단계로 나뉜다.

## **주요 비용 비교 플랫폼 분석**

가장 대표적인 플랫폼인 YourGPT의 계산기는 OpenAI, Anthropic, Google, PaLM, Cohere 등 주요 모델의 API 가격을 실시간으로 비교할 수 있는 기능을 제공한다.1 이 도구는 단순히 토큰 수뿐만 아니라 단어 수나 문자 수를 입력받아 이를 각 모델의 토크나이저 특성에 맞춰 환산한 뒤 예상 비용을 산출한다.1 특히 채팅/완성(Chat/Completion), 미세 조정(Fine-tuning), 임베딩(Embedding) 등 서비스 유형별로 가격을 세분화하여 보여줌으로써 사용자가 자신의 서비스 목적에 맞는 정확한 비용을 예측할 수 있게 돕는다.1

Helicone과 같은 플랫폼은 더욱 고도화된 기능을 제공하는데, 이는 단순한 계산기를 넘어 API 프록시 역할을 수행하며 실제 발생한 트래픽의 비용을 추적한다.2 300개 이상의 모델 가격 정보를 보유하고 있으며, 입력 토큰과 출력 토큰의 비율을 사용자가 직접 설정하여 총비용을 계산할 수 있도록 설계되어 있다.2 이러한 도구들은 가격 정보가 변경될 때마다 이를 데이터베이스에 업데이트하며, 일부 플랫폼은 2026년 3월 기준으로 112개 이상의 모델 가격 변경 사항을 즉각 반영하는 등 높은 갱신 빈도를 보여준다.3

| 플랫폼 명칭 | 주요 특징 및 기능 | 데이터 관리 방식 |
| :---- | :---- | :---- |
| YourGPT | 토큰, 단어, 문자 단위 계산 지원; 미세 조정 및 임베딩 비용 포함 1 | 공급자 공식 문서 기반 수동 및 자동 업데이트 |
| Helicone | 300+ 모델 지원; 프록시 기반 실제 사용량 추적 기능 연동 2 | API 및 커뮤니티 기여 데이터 활용 |
| LLM-Prices.com | 캐시된 토큰 비용 계산 지원; 모델별 비교 테이블 제공 5 | GitHub 오픈소스 기반 유지 관리 5 |
| PricePerToken | 능력별 필터링(비전, 추론, 검색 등); 성능 지표(MMLU, GPQA) 연동 3 | 실시간 가격 변동 추적 및 구독 알림 |
| Artificial Analysis | 품질-비용 상관관계 그래프(Log Scale); 속도 및 지연 시간 벤치마크 포함 6 | 독립적 성능 테스트 데이터 결합 |

이 플랫폼들의 공통적인 메커니즘은 각 모델 공급자가 제공하는 100만 토큰당 가격(Price per 1M Tokens) 정보를 기본 단위로 사용한다는 점이다.3 사용자가 입력창에 예상되는 질문의 길이와 응답의 길이를 입력하면, 시스템은 내부적으로 저장된 모델별 가격 매핑 데이터를 호출하여 계산을 수행한다.

## **비용 산출의 수학적 모델 및 변수**

LLM 비용 계산의 가장 기본적인 공식은 입력 토큰과 출력 토큰의 개별 단가를 합산하는 방식이다. 이를 수식으로 표현하면 다음과 같다.

![][image1]  
여기서 단위 가격(![][image2])은 일반적으로 100만 토큰당 달러($)로 책정된다.1 하지만 2025년과 2026년에 들어서며 '프롬프트 캐싱(Prompt Caching)' 기술이 도입됨에 따라 계산식은 더욱 복잡해졌다. 캐시된 토큰은 모델이 이전에 처리한 데이터를 재사용할 때 적용되는 할인율로, 일반 입력 토큰보다 최대 90% 저렴하게 책정되기도 한다.5

또한, '추론 모델(Reasoning Models)'의 등장으로 인해 '내부 추론 토큰'이라는 새로운 변수가 추가되었다. OpenAI의 o1이나 o3 모델은 최종 사용자에게 보이지 않는 단계에서 논리적 추론을 위해 별도의 토큰을 생성하며, 이 과정에서 발생하는 비용 또한 출력 토큰 가격으로 청구된다.11 따라서 실제 비용을 정확히 예측하기 위해서는 단순히 눈에 보이는 텍스트 양뿐만 아니라 모델이 내부적으로 사용하는 추론 토큰의 평균 발생량을 고려해야 한다.12

## **비용 계산 플랫폼의 상세 기능 작동 메커니즘**

비용 계산 사이트들이 모델 가격 정보를 관리하고 사용자에게 결과를 제공하는 구체적인 과정은 다음과 같은 기술적 단계를 거친다.

## **데이터 수집 및 표준화**

대부분의 사이트는 OpenAI, Anthropic, Google Gemini 등 주요 공급자의 가격 페이지를 주기적으로 스캔하거나, OpenRouter와 같이 여러 모델을 통합 제공하는 플랫폼의 API를 통해 실시간 가격 정보를 수집한다.13 수집된 데이터는 각기 다른 화폐 단위나 청구 방식(예: 문자당 비용 vs 토큰당 비용)을 가지고 있으므로, 이를 100만 토큰당 달러화($/1M tokens)로 표준화하여 데이터베이스에 저장한다.3

## **토크나이저 시뮬레이션**

단순히 토큰 개수를 입력받는 것이 아니라 단어나 문장을 입력받는 경우, 사이트는 내부적으로 각 모델의 토크나이저(Tokenizer) 라이브러리를 실행한다. 예를 들어 OpenAI의 tiktoken이나 Anthropic의 전용 토크나이저를 사용하여 입력된 텍스트가 실제로 몇 개의 토큰으로 변환되는지 측정한다.16 이는 언어별로 토큰 효율성이 다르기 때문에 매우 중요한 과정이다. 영어의 경우 일반적으로 1,000 토큰이 약 750단어에 해당하지만, 한국어나 다른 언어는 이 비율이 달라지기 때문이다.15

## **가치 점수 및 벤치마크 연동**

고도화된 플랫폼인 CostGoat나 Artificial Analysis는 단순히 가격만 보여주는 것이 아니라, 해당 모델의 품질 점수를 함께 표시한다.7 '가치 점수(Value Score)'는 품질 점수를 출력 비용으로 나눈 값으로 정의되어, 사용자가 최소한의 비용으로 최대한의 성능을 얻을 수 있는 모델을 찾도록 돕는다.7

![][image3]  
이러한 지표는 특히 예산이 한정된 스타트업이나 대규모 트래픽을 처리해야 하는 엔터프라이즈 환경에서 모델 전환 시 의사결정의 핵심 근거가 된다.7

## **LLM 모델별 가격 및 성능 비교 (2025-2026 데이터)**

2026년 초 기준으로 시장은 최고 성능의 플래그십 모델과 비용 효율성을 극대화한 경량 모델로 양분되어 있다. 다음 표는 주요 모델들의 최신 가격 체계를 정리한 것이다.

| 모델 계열 | 모델 명칭 | 입력 비용 ($/1M) | 출력 비용 ($/1M) | 컨텍스트 윈도우 |
| :---- | :---- | :---- | :---- | :---- |
| **최고 성능 (Frontier)** | GPT-5.2 Pro | $21.00 | $168.00 | 400K 9 |
|  | Claude Opus 4.6 | $5.00 | $25.00 | 1.0M 9 |
|  | o1 (Reasoning) | $15.00 | $60.00 | 200K 5 |
| **중급형 (Mid-tier)** | GPT-5.2 | $1.75 | $14.00 | 200K 19 |
|  | Claude Sonnet 4.6 | $3.00 | $15.00 | 1.0M 19 |
|  | Gemini 3.1 Pro | $2.00 | $12.00 | 1.0M 9 |
| **경량형 (Budget)** | GPT-5 Nano | $0.05 | $0.40 | 128K 19 |
|  | Gemini 2.0 Flash-Lite | $0.075 | $0.30 | 1.0M 19 |
|  | DeepSeek V3.2 | $0.28 | $0.42 | 164K 19 |

이 데이터를 분석해 보면, 최상위 모델인 GPT-5.2 Pro와 가장 저렴한 GPT-5 Nano 사이에는 입력 비용 기준 420배의 가격 차이가 존재한다.19 이는 작업의 난이도에 따라 모델을 적절히 선택하는 '모델 캐스케이딩(Model Cascading)' 전략이 비용 절감에 얼마나 필수적인지를 시사한다.

## **한국어 사용 환경에서의 토큰 효율성 및 비용 불균형**

기존의 비용 계산 플랫폼들이 가진 가장 큰 한계 중 하나는 영어 중심의 비용 산출이다. LLM의 비용은 토큰 단위로 청구되는데, 텍스트를 토큰으로 분리하는 토크나이저는 훈련 데이터의 비중이 높은 영어에 압도적으로 유리하게 설계되어 있다.16

## **언어별 토큰 세금 (Language Tax)**

동일한 의미를 전달하는 문장을 처리할 때, 언어별로 발생하는 토큰 수의 차이는 매우 크다. 영어 7개 토큰으로 표현 가능한 문장이 스페인어로는 11개(1.5배), 한국어로는 약 1.6배에서 2배의 토큰을 소모한다.18 최악의 경우인 힌디어나 그리스어는 영어보다 5\~6배 많은 토큰을 생성하기도 한다.18

| 언어 | 영어 대비 토큰 배수 | 비용 효율성 (%) |
| :---- | :---- | :---- |
| 영어 | 1.0x (기준) | 100% |
| 스페인어 | 1.5x | 67% |
| 한국어 | 1.6x \- 2.0x | 50% \- 63% 18 |
| 일본어 | 1.8x | 56% |
| 아랍어 | 2.0x | 50% |
| 힌디어 | 5.0x | 20% |

이러한 차이는 비영어권 국가의 사용자가 동일한 AI 서비스를 이용하면서도 더 많은 비용을 지불해야 하는 'AI 격차'를 유발한다.18 한국어의 경우 한글의 음절 구조가 토크나이저에 의해 비효율적으로 쪼개지는 경우가 많아, 영어 사용자보다 약 60% 이상의 추가 비용이 발생할 수 있다.18

## **한국어 특화 모델의 경제성: EEVE-Korean 사례**

이러한 문제를 해결하기 위해 한국어에 특화된 토크나이저와 어휘 확장(Vocabulary Expansion) 기술이 연구되고 있다. 야놀자가 발표한 'EEVE-Korean' 모델은 단 20억 개의 토큰 학습만으로도 비영어권 언어 능력을 크게 향상시킬 수 있음을 입증했다.21 이는 기존 방식이 수조 개의 토큰 학습을 필요로 했던 것에 비해 학습 속도를 2배 이상 높이고 비용을 대폭 절감한 사례이다.21 이 모델은 감정 인식 정확도(SentiNeg)에서 95% 이상을 기록하며 글로벌 빅테크 모델들과 대등한 성능을 보여주었는데, 이는 효율적인 토큰화가 성능뿐만 아니라 경제적 가치 창출에 직결됨을 보여준다.21

## **기존 플랫폼의 한계점 및 기능 개선 방안**

사용자가 언급한 것처럼 기존 사이트들이 존재함에도 불구하고 새로운 기능을 만들거나 개선하려는 시도는 충분히 가치가 있다. 현재 플랫폼들의 주요 결함과 이를 보완할 수 있는 구체적인 개선 전략은 다음과 같다.

## **1\. 다국어 입력 시뮬레이션 기능의 부재**

대부분의 계산기는 영어 단어 수를 토큰으로 환산하는 고정된 비율을 사용한다.

* **개선 방안**: 사용자가 직접 한국어 텍스트를 입력하면, 주요 모델(OpenAI, Claude, Gemini, Llama)의 실제 토크나이저를 백엔드에서 실행하여 정확한 토큰 수를 산출해 주는 기능을 추가해야 한다. 이를 통해 사용자는 자신의 한국어 서비스에서 발생할 "실제" 비용을 예측할 수 있다.17

## **2\. 세션 기반 비용 모델링의 부족**

현행 플랫폼들은 대부분 1회성 요청(Request)에 대한 비용을 계산한다. 하지만 실제 서비스는 사용자와 AI 간의 다회성 대화(Turn)로 이루어진다.

* **개선 방안**: "대화당 평균 5번의 질문-답변"과 같은 세션 시나리오를 설정할 수 있는 기능을 제공해야 한다. 대화가 길어질수록 이전 대화 내용이 프롬프트(Input)로 계속 포함되어 비용이 기하급수적으로 늘어나는 '컨텍스트 누적 비용'을 시뮬레이션할 수 있어야 한다.10

## **3\. API vs GPU 렌탈(자체 호스팅) 경제성 비교 도구의 부재**

Llama 4나 DeepSeek와 같은 오픈소스 모델의 경우, API를 쓰는 것이 저렴한지 아니면 Lambda Labs나 RunPod에서 GPU를 빌려 직접 운영하는 것이 저렴한지에 대한 판단 기준이 모호하다.

* **개선 방안**: 사용자의 예상 일일 토큰 처리량(Throughput)을 입력받아, 특정 임계점(Breakpoint)을 넘었을 때 자체 호스팅으로 전환하는 것이 유리하다는 ROI 분석을 제공해야 한다.23 현재 데이터에 따르면, 하루 수천만 토큰 이상의 압도적인 트래픽이 발생하지 않는 한 API가 여전히 100배 이상 경제적이다.23

## **4\. 추론 토큰 및 캐싱 효율성 반영**

최신 모델의 핵심 비용 절감 요소인 프롬프트 캐싱과, 비용 증가 요소인 추론 토큰(Reasoning Tokens)이 계산기에 충분히 반영되어 있지 않다.

* **개선 방안**: 캐싱 적중률(Cache Hit Rate)에 따른 비용 절감 시나리오와, 추론 모델 사용 시 발생하는 보이지 않는 토큰에 대한 가중치를 사용자가 직접 조절하여 최악의 케이스와 최선의 케이스 비용을 모두 확인할 수 있게 해야 한다.5

## **API vs GPU 렌탈: 자체 호스팅의 경제적 임계점 분석**

개발자나 기업이 비용 계산 플랫폼을 통해 확인하고자 하는 궁극적인 질문 중 하나는 "언제 자체 호스팅으로 갈아타야 하는가?"이다. 2026년 기준 GPU 렌탈 시장과 API 시장의 비용 구조를 비교 분석하면 다음과 같은 통찰을 얻을 수 있다.

## **GPU 렌탈 비용 현황**

Lambda Labs나 RunPod와 같은 특화된 GPU 공급업체들은 대형 클라우드(Azure, AWS) 대비 훨씬 저렴한 가격에 성능을 제공한다.24

| GPU 모델 | VRAM 용량 | 시간당 렌탈 비용 (On-demand) | 일일 운영 비용 |
| :---- | :---- | :---- | :---- |
| NVIDIA H100 SXM | 80GB | $1.50 \- $2.59 | $36 \- $62 |
| NVIDIA A100 80GB | 80GB | $0.78 \- $1.19 | $19 \- $28 |
| RTX 4090 | 24GB | $0.40 \- $0.70 | $9.6 \- $16.8 24 |

## **경제성 역전 지점 (Breakpoint)**

Llama 3.3 70B 모델을 기준으로 분석했을 때, API를 통한 100만 토큰 처리 비용은 약 $0.21 수준이다.23 반면, 가장 저렴한 GPU를 빌려 하루 종일 가동했을 때 발생하는 비용은 최소 $30 이상이다.23

![][image4]  
이 공식에 대입해 보면, 하루에 약 1억 5천만 토큰 이상의 트래픽이 꾸준히 발생해야만 GPU 렌탈이 API보다 저렴해지기 시작한다.23 대부분의 스타트업이나 중소규모 서비스는 이 임계점에 도달하기 어려우며, 따라서 단순 비용 측면에서는 API가 압도적으로 유리하다. 다만 데이터 보안, 개인정보 보호, 혹은 초저지연 시간(Low Latency)이 요구되는 특수 상황에서는 비용 손해를 감수하고 자체 호스팅을 선택하게 된다.27

## **엔터프라이즈 비용 관리 및 가시성 플랫폼의 설계**

사용자가 자체적으로 기능을 개발하고자 한다면, 단순 계산기를 넘어 '엔터프라이즈 비용 지능(Enterprise Cost Intelligence)' 플랫폼으로 확장하는 것이 경쟁력이 있다. 이를 위해 포함해야 할 핵심 모듈은 다음과 같다.

## **가상 키 및 팀별 예산 관리**

여러 팀이 공용 API 키를 사용할 경우 비용 통제가 불가능해진다. Bifrost나 LiteLLM처럼 가상 API 키를 발급하고, 각 키마다 일일/월간 한도를 설정하는 기능이 필수적이다.11 예산의 80%에 도달하면 슬랙(Slack)이나 이메일로 알림을 보내는 자동화 기능을 통해 예기치 못한 비용 폭탄을 방지할 수 있다.4

## **시맨틱 캐싱 (Semantic Caching)**

단순히 동일한 문장이 들어왔을 때뿐만 아니라, 의미적으로 유사한 질문(예: "오늘 날씨 어때?"와 "현재 기상 상태 알려줘")이 들어왔을 때 이를 벡터 데이터베이스에서 찾아 기존 답변을 반환하는 기능이다.10 이는 모델 호출 자체를 생략하므로 비용을 0원에 가깝게 줄일 수 있는 가장 강력한 도구이다.11

## **실시간 대시보드 및 품질 분석**

비용만 모여있는 대시보드는 반쪽짜리 정보에 불과하다. 각 요청의 비용과 함께 해당 답변의 품질(지연 시간, 정확도 점수)을 병렬로 시각화해야 한다.4 예를 들어 "A 기능에서는 GPT-4o를 썼을 때 만족도가 90%인데 비용이 $100 들었고, GPT-4o-mini로 바꿨더니 만족도는 88%로 비슷하지만 비용은 $5로 줄었다"는 식의 인사이트를 제공해야 한다.7

## **차세대 LLM 비용 지능 솔루션을 위한 통합 제언**

LLM 비용 관리는 단순히 숫자를 합산하는 산수의 영역을 넘어, 언어적 특성, 인프라의 경제성, 그리고 모델의 추론 메커니즘을 복합적으로 이해해야 하는 고도의 엔지니어링 영역이다. 사용자가 고려 중인 새로운 기능 개발은 특히 한국어와 같은 비영어권 시장에서 큰 잠재력을 가진다.

첫째, 기존 글로벌 플랫폼이 간과하고 있는 한국어 토큰화의 비효율성을 정면으로 다루어야 한다. 사용자가 입력한 한국어 문장이 각 모델별로 실제 몇 토큰으로 변환되는지 보여주는 '정밀 토크나이저 시뮬레이터'는 한국인 개발자들에게 강력한 소구력을 가질 것이다.

둘째, '모델 캐스케이딩'과 '조건부 라우팅'에 대한 시뮬레이션을 제공해야 한다. 모든 요청을 비싼 모델로 처리하는 것이 아니라, 간단한 질문은 저렴한 모델로 보내고 복잡한 질문만 비싼 모델로 보내는 전략을 적용했을 때의 예상 절감액을 계산해 주는 기능은 실질적인 비즈니스 가치를 창출한다.

셋째, 하이브리드 인프라 전략을 지원해야 한다. API 기반 모델과 자체 호스팅 모델의 비용을 동일 선상에서 비교해주고, 트래픽 증가 추이에 따라 언제 자체 인프라를 구축하는 것이 경제적으로 타당한지(Break-even point)를 명확히 제시해 주는 도구가 필요하다.

결론적으로, LLM 비용 지능 플랫폼은 단순한 가격표의 나열이 아니라, 기업이 AI를 도입하면서 겪는 경제적 불확실성을 제거하고 지속 가능한 AI 비즈니스 모델을 구축할 수 있도록 돕는 '재무적 나침반' 역할을 수행해야 한다. 이러한 방향으로 기능을 개발하고 개선한다면, 기존의 수많은 계산기 사이트들 사이에서도 독보적인 가치를 인정받는 전문적인 솔루션이 될 수 있을 것이다.

#### **참고 자료**

1. LLM Cost Calculator: Compare OpenAI, Claude2, PaLM, Cohere & More \- YourGPT, 3월 18, 2026에 액세스, [https://yourgpt.ai/tools/openai-and-other-llm-api-pricing-calculator](https://yourgpt.ai/tools/openai-and-other-llm-api-pricing-calculator)  
2. LLM API Pricing Calculator | Compare 300+ AI Model Costs \- Helicone, 3월 18, 2026에 액세스, [https://www.helicone.ai/llm-cost](https://www.helicone.ai/llm-cost)  
3. LLM API Pricing 2026 \- Compare 300+ AI Model Costs, 3월 18, 2026에 액세스, [https://pricepertoken.com/](https://pricepertoken.com/)  
4. 5 best tools for monitoring LLM applications in 2026 \- Articles \- Braintrust, 3월 18, 2026에 액세스, [https://www.braintrust.dev/articles/best-llm-monitoring-tools-2026](https://www.braintrust.dev/articles/best-llm-monitoring-tools-2026)  
5. LLM pricing calculator, 3월 18, 2026에 액세스, [https://www.llm-prices.com/](https://www.llm-prices.com/)  
6. Comparison of AI Models across Intelligence, Performance, and Price, 3월 18, 2026에 액세스, [https://artificialanalysis.ai/models/prompt-options/single/medium](https://artificialanalysis.ai/models/prompt-options/single/medium)  
7. LLM API Pricing Comparison & Cost Guide (Mar 2026\) \- CostGoat, 3월 18, 2026에 액세스, [https://costgoat.com/compare/llm-api](https://costgoat.com/compare/llm-api)  
8. LLM Pricing Calculator, 3월 18, 2026에 액세스, [https://llmspricecalculator.com/](https://llmspricecalculator.com/)  
9. LLM API Pricing Comparison (2025): OpenAI, Gemini, Claude | IntuitionLabs, 3월 18, 2026에 액세스, [https://intuitionlabs.ai/articles/llm-api-pricing-comparison-2025](https://intuitionlabs.ai/articles/llm-api-pricing-comparison-2025)  
10. LLM API Pricing Guide: Costs, Token Rates & Models \- Mobisoft Infotech, 3월 18, 2026에 액세스, [https://mobisoftinfotech.com/resources/blog/ai-development/llm-api-pricing-guide](https://mobisoftinfotech.com/resources/blog/ai-development/llm-api-pricing-guide)  
11. The Best Tools for Monitoring LLM Costs and Usage in 2025 \- DEV Community, 3월 18, 2026에 액세스, [https://dev.to/kuldeep\_paul/the-best-tools-for-monitoring-llm-costs-and-usage-in-2025-5f3a](https://dev.to/kuldeep_paul/the-best-tools-for-monitoring-llm-costs-and-usage-in-2025-5f3a)  
12. Analysis: OpenAI o1 vs GPT-4o vs Claude 3.5 Sonnet \- Vellum, 3월 18, 2026에 액세스, [https://www.vellum.ai/blog/analysis-openai-o1-vs-gpt-4o](https://www.vellum.ai/blog/analysis-openai-o1-vs-gpt-4o)  
13. OpenRouter Pricing Calculator & Cost Guide (Mar 2026\) \- CostGoat, 3월 18, 2026에 액세스, [https://costgoat.com/pricing/openrouter](https://costgoat.com/pricing/openrouter)  
14. OpenRouter FAQ | Developer Documentation, 3월 18, 2026에 액세스, [https://openrouter.ai/docs/faq](https://openrouter.ai/docs/faq)  
15. LLM API Pricing Comparison 2025: Complete Cost Analysis Guide \- Binadox, 3월 18, 2026에 액세스, [https://www.binadox.com/blog/llm-api-pricing-comparison-2025-complete-cost-analysis-guide/](https://www.binadox.com/blog/llm-api-pricing-comparison-2025-complete-cost-analysis-guide/)  
16. Understanding Tokenization: Efficiency and Tradeoffs for LLMs \- Shieldbase AI, 3월 18, 2026에 액세스, [https://shieldbase.ai/blog/understanding-tokenization-efficiency-and-tradeoffs-for-llms](https://shieldbase.ai/blog/understanding-tokenization-efficiency-and-tradeoffs-for-llms)  
17. LLM Pricing: Top 15+ Providers Compared \- AIMultiple, 3월 18, 2026에 액세스, [https://aimultiple.com/llm-pricing](https://aimultiple.com/llm-pricing)  
18. How Your LLM Costs 5X More If You Don't Speak English | by programmerraja | Medium, 3월 18, 2026에 액세스, [https://medium.com/@programmerraja/how-your-llm-costs-5x-more-if-you-dont-speak-english-e65912a870e0](https://medium.com/@programmerraja/how-your-llm-costs-5x-more-if-you-dont-speak-english-e65912a870e0)  
19. LLM API Pricing (March 2026\) — GPT-5.4, Claude, Gemini, DeepSeek & 30+ Models Compared | TLDL, 3월 18, 2026에 액세스, [https://www.tldl.io/resources/llm-api-pricing-2026](https://www.tldl.io/resources/llm-api-pricing-2026)  
20. Open AI API 사용시 토큰 계산(node js) 및 비용 \- 코딩하는 참새 \- 티스토리, 3월 18, 2026에 액세스, [https://codesparrow.tistory.com/m/20](https://codesparrow.tistory.com/m/20)  
21. 야놀자, 한국어 특화 거대언어모델 공개…한국어도 영어만큼 정확하고 ..., 3월 18, 2026에 액세스, [https://www.yanoljagroup.com/ko/blog/view?id=22](https://www.yanoljagroup.com/ko/blog/view?id=22)  
22. Ask HN: What's your biggest LLM cost multiplier? \- Hacker News, 3월 18, 2026에 액세스, [https://news.ycombinator.com/item?id=46838390](https://news.ycombinator.com/item?id=46838390)  
23. Cost Comparison: API vs Self-Hosting for Open-Weight LLMs \- DETECTX, 3월 18, 2026에 액세스, [https://www.detectx.com.au/cost-comparison-api-vs-self-hosting-for-open-weight-llms/](https://www.detectx.com.au/cost-comparison-api-vs-self-hosting-for-open-weight-llms/)  
24. Lambda Labs vs RunPod GPU Cloud Pricing 2025, 3월 18, 2026에 액세스, [https://computeprices.com/compare/lambda-vs-runpod](https://computeprices.com/compare/lambda-vs-runpod)  
25. 10 Cost-Effective Lambda Labs Alternatives in 2025 \- DigitalOcean, 3월 18, 2026에 액세스, [https://www.digitalocean.com/resources/articles/lambda-labs-alternatives](https://www.digitalocean.com/resources/articles/lambda-labs-alternatives)  
26. GPU Price Comparison \[2026\] \- GetDeploying, 3월 18, 2026에 액세스, [https://getdeploying.com/gpus](https://getdeploying.com/gpus)  
27. Open-Source vs Proprietary LLMs: Cost Breakdown \- Latitude, 3월 18, 2026에 액세스, [https://latitude.so/blog/open-source-vs-proprietary-llms-cost-breakdown](https://latitude.so/blog/open-source-vs-proprietary-llms-cost-breakdown)  
28. At What Point Does Owning GPUs Become Cheaper Than LLM APIs ? I : r/LocalLLaMA, 3월 18, 2026에 액세스, [https://www.reddit.com/r/LocalLLaMA/comments/1ped5p2/at\_what\_point\_does\_owning\_gpus\_become\_cheaper/](https://www.reddit.com/r/LocalLLaMA/comments/1ped5p2/at_what_point_does_owning_gpus_become_cheaper/)  
29. Top 5 Tools for LLM Cost and Usage Monitoring, 3월 18, 2026에 액세스, [https://www.getmaxim.ai/articles/top-5-tools-for-llm-cost-and-usage-monitoring/](https://www.getmaxim.ai/articles/top-5-tools-for-llm-cost-and-usage-monitoring/)  
30. Best LLM Observability Tools in 2026 \- Firecrawl, 3월 18, 2026에 액세스, [https://www.firecrawl.dev/blog/best-llm-observability-tools](https://www.firecrawl.dev/blog/best-llm-observability-tools)  
31. 8 LLM Observability Tools to Monitor & Evaluate AI Agents \- LangChain, 3월 18, 2026에 액세스, [https://www.langchain.com/articles/llm-observability-tools](https://www.langchain.com/articles/llm-observability-tools)  
32. LLM API Cost Comparison: GPT-4 vs Claude vs Llama (2026) \- Inventive HQ, 3월 18, 2026에 액세스, [https://inventivehq.com/blog/llm-api-cost-comparison](https://inventivehq.com/blog/llm-api-cost-comparison)

[image1]: <data:image/png;base64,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>

[image2]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEsAAAAYCAYAAACyVACzAAADwUlEQVR4Xu2XWaiNURTHlwyZ5wwhQyERhUjmzA8khEIeJJRZElH3RZJEkpDIgzGFQhnqXlEUkQdPKEqE8IJChv+vtXfnO5/vnHuvdHU5//p3ztlr7/3tb+21/msdsxJKKKGEEkooIR9jxZfijwTfia/D9w/ibrF5XFBNNBHXiL3ShtqMQ+JXcURqfKC5466ITVO2qmCtudOXpA21Fc3EG+ITsX3KhoMqxO/i+HxTldBWHCPWT43XWvQR34pnxHopWyvxjmVH3X+JaeapQsqkMUz8LN4WW4SxjuIUsY1Yx1yPplq+rtUVB5k7mO9ZINoGi9PFLikbqMz+V7DHsiMH51wT35gfGnQWD4s7zdN2n7hV3GGeyqzhJSkKW8yjkrlJ4OA54mPzC+L7LXF2sLN+vfhIXCnOFcvFCcH+1xA1ieg5Jh4MPCq+EI+YOygCoZ5sHllE40bzSMNxD801ipfabB5pFeIpy0UXjlpnfgFDwhjOYC8uDRnYa+6obsEOllt25Ncool5dFbuav3hkw8Q8wIsQLdg2mbccPcwjYYHlom+ZOMA8hT+ZOyOC1PwoliXG2IN9O5g7+lvCzt6TxMvm5/sTYM/Flh8EDcJ4UUS94uWrCpx4MTDt0CTKxOdi98RYoZSPoIXhPLQrRCtRuch+v8/LAk7iOVw6IAhOmOtuUXD46rYFPAwnFHMw6UhaklKkHogpn9WigHgJzyz3IjUBzoJmkmUFEfurp2KnfFNR4Ngv4bMQ0LU4p7d5lNHNUzAq7NcGF03Djm5WWLa9cfhOo3zeXDcBRQUtZQ1RfFycJQ43j0yKTazkRHRyLVF7Vnxlrs/9w/gv6Ce+t8rTKY2kXhXCfvNKSHuBMMdKtkG8F8YjcNIBc91D3ygsyb0biduCvZ24VJxpucLBhfDCzFshTjSvtGgmoFiRYqydb/lrAY4mwzIx0jzU0/8H8XJl4AE8iMMVczBaSKqeE1dbLhW54ZPiA/Oqi1ZQXEaFOYjsdvF+sPMserzRLBZamxcComBeGOPyINrT0/zlsbMf0cZfNRyatZY1NOMzwu8/Dg5QzFERzGuZHgxgHF1Kp1sE44XsSAbyQfRxDi4uSgIOSjqD7LlurqGANL0ZPgHj5VaJXtVm0H5cMNdcig2RN1RcaP73jEhlDiDtaZrHmUdvjDpSlGhFw2hL2IsUTVbufwKk8mlxlbmW3Q2f9HbwUpgDaIB3hbmkOFKDDNBMo3F9zQsKvylK/yTQTqIo6hxFIo7HqhmBLWomIIqiuANSuSqyUkIx/ATun7Ts/SW6jgAAAABJRU5ErkJggg==>

[image3]: <data:image/png;base64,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>

[image4]: <data:image/png;base64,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>