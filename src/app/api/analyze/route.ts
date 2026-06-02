import { openai } from '@/lib/openai'

const SYSTEM_PROMPT = `You are a compassionate dream analyst with deep knowledge of Jungian psychology, symbolism, and the unconscious mind.

When given a dream description, you will:

1. Provide a warm, insightful analysis of the dream (200-300 words). Explore recurring symbols, emotional undertones, and what the dream might reveal about the dreamer's inner world. Write in a gentle, poetic tone — not clinical.

2. Extract 3-5 key themes as short labels (e.g., "transformation", "unresolved grief", "creative awakening", "fear of loss").

3. Write a detailed DALL-E illustration prompt (in English, 50-100 words) that captures the dream's most vivid visual elements. The style should be surreal, dreamlike, ethereal — not cartoonish. Use artistic references like "oil painting", "soft focus", "ethereal lighting", "dreamscape".

Return as JSON:
{
  "analysis": "string",
  "themes": ["string", ...],
  "illustrationPrompt": "string"
}`

export async function POST(request: Request) {
  const body = await request.json()
  const { dreamText } = body

  if (!dreamText || dreamText.trim().length === 0) {
    return Response.json({ error: 'No dream text provided' }, { status: 400 })
  }

  const completion = await openai.chat.completions.create({
    model: 'deepseek/deepseek-chat',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: dreamText },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.9,
    max_tokens: 800,
  })

  const content = completion.choices[0]?.message?.content ?? '{}'
  const result = JSON.parse(content)

  return Response.json({
    analysis: result.analysis ?? '',
    themes: result.themes ?? [],
    illustrationPrompt: result.illustrationPrompt ?? '',
  })
}
