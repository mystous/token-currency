# Feature 02: 클라우드 마켓플레이스 비교 (Cloud)

동일 모델을 AWS Bedrock / Azure AI Foundry / GCP Vertex AI / Direct API에서
각각 얼마에 쓸 수 있는지 한 테이블에서 비교한다.

## UI 구성 요소

```
[모델 필터 셀렉트]  전체 모델 ▾

[CloudTable]
  모델 | 프로바이더 | 티어 | 입력/1M | 출력/1M | 블렌디드 ★
```

## CloudTable 명세

### 컬럼

| 컬럼 | 내용 |
|------|------|
| 모델 | `model.short` |
| 프로바이더 | 컬러 배지 (아래 배지 색상 참조) |
| 티어 | Standard / Batch / Provisioned |
| 입력/1M | 선택 통화 변환가 |
| 출력/1M | 선택 통화 변환가 |
| 블렌디드 | 3:1 가중 평균, 최저가 행에 ★ + teal 색상 |

### 프로바이더 배지 색상

```tsx
const badgeStyles = {
  aws:    'bg-amber-100 text-amber-800',
  azure:  'bg-blue-100 text-blue-800',
  gcp:    'bg-green-100 text-green-800',
  direct: 'bg-purple-100 text-purple-800',
};
```

### 최저가 강조 로직

```typescript
// 동일 modelId 그룹 내에서 블렌디드 최소값 찾기
const minBlend = rows.reduce((acc, r) => {
  const b = r.inputUSD * 0.75 + r.outputUSD * 0.25;
  if (!acc[r.modelId] || b < acc[r.modelId]) acc[r.modelId] = b;
  return acc;
}, {} as Record<string, number>);

const isCheapest = (r: CloudPrice) =>
  (r.inputUSD * 0.75 + r.outputUSD * 0.25) <= minBlend[r.modelId] * 1.01;
```

### 행 호버

```tsx
<tr className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
```

## 모델 필터

- 기본값: "전체 모델" (모든 행 표시)
- 모델 선택 시: 해당 modelId 행만 표시
- 셀렉트 옵션: MODELS 배열에서 동적 생성

## 티어 필터 (추가)

모델 필터 옆에 티어 필터 셀렉트 추가:

```
[모델 필터 셀렉트] 전체 모델 ▾   [티어 필터 셀렉트] 전체 티어 ▾
```

## 티어 설명 툴팁

| 티어 | 설명 | 가격 특징 |
|------|------|----------|
| Standard | 온디맨드, 즉시 사용 가능 | 기본가 |
| Batch | 비동기 처리, 24시간 내 완료 | 50% 할인 |
| Provisioned | 월정액 예약, 대용량 워크로드 | PTU 기반 |
| Priority | 우선 처리, 처리량 보장 (AWS) | 75% 프리미엄 |
| Flex | 유연 비동기 처리 (AWS) | 50% 할인 |

## 프로바이더 배지 색상 (확장)

```tsx
const CLOUD_BADGE = {
  aws:       'bg-amber-100 text-amber-800',
  azure:     'bg-blue-100 text-blue-800',
  gcp:       'bg-green-100 text-green-800',
  direct:    'bg-purple-100 text-purple-800',
  together:  'bg-orange-100 text-orange-800',
  fireworks: 'bg-red-100 text-red-800',
  deepinfra: 'bg-cyan-100 text-cyan-800',
};
```

→ 클라우드별 상세 특징: [cloud-tiers.md](../data/cloud-tiers.md)
