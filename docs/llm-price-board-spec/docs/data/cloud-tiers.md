# 데이터: 클라우드 티어 및 프로바이더 가이드

→ 클라우드 가격 데이터: [cloud-prices.md](./cloud-prices.md)

## 티어 설명

| 티어 | 설명 | 특징 |
|------|------|------|
| Standard | 온디맨드, 즉시 사용 가능 | 기본 가격, SLA 보장 |
| Batch | 비동기 처리, 24시간 내 완료 | **50% 할인**, 실시간 불필요한 워크로드 |
| Provisioned | 월정액 예약, 대용량 워크로드 | GPU/PTU 기반, 월 최소 $15K~ |
| Priority | 우선 처리, 높은 처리량 보장 | **75% 프리미엄** (AWS Bedrock) |
| Flex | 유연 처리, 비동기 | **50% 할인** (AWS Bedrock, Batch와 유사) |

## 프로바이더 배지 색상

```tsx
const CLOUD_BADGE = {
  aws:       'bg-amber-100 text-amber-800',
  azure:     'bg-blue-100 text-blue-800',
  gcp:       'bg-green-100 text-green-800',
  direct:    'bg-purple-100 text-purple-800',
  together:  'bg-orange-100 text-orange-800',
  fireworks: 'bg-red-100 text-red-800',
  deepinfra: 'bg-cyan-100 text-cyan-800',
} as const;
```

## 클라우드별 특징

### AWS Bedrock
- 18+ 프로바이더, 10+ 리전별 가격 차이
- 4가지 과금 티어: Standard / Priority / Flex / Batch
- Priority: 처리량 보장이 필요한 프로덕션 워크로드 (Standard 대비 75% 프리미엄)
- Flex: Batch와 유사하나 더 유연한 처리 (50% 할인)

### Azure AI Foundry
- PTU(Provisioned Throughput Unit) 기반 예약 가격
- 조건부 할증: GPT-5.4의 272K 초과 컨텍스트에서 입력 2배, 출력 1.5배
- Batch: 50% 할인, 글로벌 배치 처리

### GCP Vertex AI
- 200K 초과 장문 할증
- Model Optimizer: 동적 가격/품질 트레이드오프 (비용/품질 설정 가능)
- Batch: 50% 할인

### 서드파티 프로바이더 (오픈소스 모델)
- **Together AI**: 마크업 없는 원가 전달, 빠른 추론 엔진
- **Fireworks AI**: 경쟁적 가격, 높은 처리량
- **Deepinfra**: 최저가 포지셔닝, 다수 오픈소스 모델 지원

## 가격 업데이트 주기

클라우드 마켓플레이스 가격은 직접 API 가격보다 더 안정적이지만
분기마다 한 번씩 각 공식 페이지를 확인해 업데이트한다:

- AWS Bedrock: https://aws.amazon.com/bedrock/pricing/
- Azure AI Foundry: https://azure.microsoft.com/pricing/details/ai-foundry-models/
- GCP Vertex AI: https://cloud.google.com/vertex-ai/generative-ai/pricing
- Together AI: https://www.together.ai/pricing
- Fireworks AI: https://fireworks.ai/pricing
- Deepinfra: https://deepinfra.com/pricing
