Read docs/data/models.md and docs/data/cloud-prices.md.

Update LLM model pricing to reflect the latest published prices.

Steps:

1. Open `src/lib/models.ts`
2. For each model whose price has changed, update `inputUSD` and/or `outputUSD`
   - Prices are always stored as USD per 1M tokens
   - Example: if new price is $3.00 per 1M input → `inputUSD: 3.00`

3. Open `src/lib/cloudPrices.ts`
4. Update any cloud marketplace prices that have changed
   - AWS Bedrock: https://aws.amazon.com/bedrock/pricing/
   - Azure AI Foundry: https://azure.microsoft.com/pricing/details/ai-foundry-models/
   - GCP Vertex AI: https://cloud.google.com/vertex-ai/generative-ai/pricing

5. Update the `updatedAt` field in `src/app/api/prices/route.ts` to today's date

6. Run `npx tsc --noEmit` to verify no type errors

7. Commit with message: `chore: update model prices YYYY-MM-DD`

Note: Never change the model `id` field — it is used as a stable key throughout the app.
