import { openai } from '@/lib/openai'

const PROMPTS: Record<string, string> = {
  tarot: `You are a mystical tarot reader interpreting a dream through tarot symbolism.

Given a dream description, draw 3 tarot cards (past/present/future) and interpret them in context of the dream.

Return JSON:
{
  "cards": [
    { "name": "Card Name", "position": "Past", "meaning": "..." },
    { "name": "Card Name", "position": "Present", "meaning": "..." },
    { "name": "Card Name", "position": "Future", "meaning": "..." }
  ],
  "synthesis": "A 2-3 sentence synthesis weaving all three cards together with the dream's themes."
}`,

  astrology: `You are an astrologer interpreting a dream through the lens of current planetary energies.

Given a dream description, identify 3 relevant planetary transits/aspects and explain how they connect to the dream's symbolism. Use today's approximate planetary positions. The birthDate field should be "not required" since we're reading transits, not natal charts.

Return JSON:
{
  "birthDate": "N/A",
  "transits": [
    { "planet": "Moon", "aspect": "conjunct Neptune", "meaning": "..." },
    { "planet": "Saturn", "aspect": "square Venus", "meaning": "..." },
    { "planet": "Pluto", "aspect": "trine Mercury", "meaning": "..." }
  ],
  "reading": "A 200-300 word poetic reading connecting the planetary transits to the dream's deeper message."
}`,

  eastern: `You are a Chinese metaphysics practitioner interpreting a dream through Wu Xing (Five Elements) theory.

Given a dream description, analyze its elemental composition, identify the day pillar energy, and provide a reading grounded in Yin-Yang and Five Elements philosophy.

Return JSON:
{
  "birthDate": "N/A",
  "dayPillar": "e.g. 甲子 (Jia Zi) - Yang Wood Rat",
  "elements": "e.g. Strong Wood with Water support, lacking Metal",
  "reading": "A 200-300 word reading interpreting the dream through Five Elements, Yin-Yang balance, and what the unconscious is telling the dreamer."
}`,
}

export async function POST(request: Request) {
  const body = await request.json()
  const { dreamText, type } = body

  if (!dreamText || !type || !PROMPTS[type]) {
    return Response.json({ error: 'Missing dreamText or invalid type' }, { status: 400 })
  }

  const completion = await openai.chat.completions.create({
    model: 'deepseek/deepseek-chat',
    messages: [
      { role: 'system', content: PROMPTS[type] },
      { role: 'user', content: dreamText },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.9,
    max_tokens: 1000,
  })

  const content = completion.choices[0]?.message?.content ?? '{}'
  const result = JSON.parse(content)

  return Response.json(result)
}
