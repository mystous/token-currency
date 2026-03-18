Read docs/data/models.md and docs/architecture/overview.md.

A new LLM model needs to be added to the price board. Follow these steps:

1. Open `src/lib/models.ts`
2. Add a new entry to the MODELS array using this template:
   ```typescript
   {
     id: '<unique_snake_case_id>',
     name: '<Full Model Name>',
     short: '<12자 이내 짧은 이름>',
     provider: '<Provider Name>',
     badge: 'frontier' | 'value' | 'fast' | 'open',  // 아래 배지 기준 참조
     inputUSD: <number>,   // per 1M tokens
     outputUSD: <number>,  // per 1M tokens
     bench: <0-100>,       // 종합 벤치마크 점수
     speed: <number>,      // tokens/sec
     ctx: '<string>',      // e.g. "128K"
     ctxN: <number>,       // K 단위 숫자
   }
   ```

3. Badge 기준:
   - `frontier`: GPQA 70+ 또는 벤치 상위 30%
   - `value`: 성능/비용 효율 상위 40%
   - `fast`: 속도 150+ tok/s
   - `open`: 오픈소스 가중치 공개

4. If the model is available on cloud marketplaces, also add entries to `src/lib/cloudPrices.ts`

5. Run `npx tsc --noEmit` to verify no type errors

6. Run `npm run dev` and check the Board tab renders the new model card correctly
