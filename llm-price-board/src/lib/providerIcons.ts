// Provider → favicon URL (Google S2 Favicon API, 32px)
const ICON_MAP: Record<string, string> = {
  'OpenAI': 'https://www.google.com/s2/favicons?domain=openai.com&sz=32',
  'Anthropic': 'https://www.google.com/s2/favicons?domain=anthropic.com&sz=32',
  'Google': 'https://www.google.com/s2/favicons?domain=deepmind.google&sz=32',
  'Meta': 'https://www.google.com/s2/favicons?domain=meta.com&sz=32',
  'DeepSeek': 'https://www.google.com/s2/favicons?domain=deepseek.com&sz=32',
  'Mistral': 'https://www.google.com/s2/favicons?domain=mistral.ai&sz=32',
  'xAI': 'https://www.google.com/s2/favicons?domain=x.ai&sz=32',
  // Endpoints
  'OpenRouter': 'https://www.google.com/s2/favicons?domain=openrouter.ai&sz=32',
  'AWS Bedrock': 'https://www.google.com/s2/favicons?domain=aws.amazon.com&sz=32',
  'Azure OpenAI': 'https://www.google.com/s2/favicons?domain=azure.microsoft.com&sz=32',
  'GCP Vertex AI': 'https://www.google.com/s2/favicons?domain=cloud.google.com&sz=32',
  'Together AI': 'https://www.google.com/s2/favicons?domain=together.ai&sz=32',
  'Fireworks AI': 'https://www.google.com/s2/favicons?domain=fireworks.ai&sz=32',
  'Deepinfra': 'https://www.google.com/s2/favicons?domain=deepinfra.com&sz=32',
};

export function getProviderIcon(provider: string): string | null {
  return ICON_MAP[provider] ?? null;
}
