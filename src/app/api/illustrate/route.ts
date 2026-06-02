export async function POST(request: Request) {
  const body = await request.json()
  const { prompt } = body

  if (!prompt || prompt.trim().length === 0) {
    return Response.json({ error: 'No prompt provided' }, { status: 400 })
  }

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    return Response.json({ error: 'API key not configured' }, { status: 500 })
  }

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      'X-Title': 'Dream Journal',
    },
    body: JSON.stringify({
      model: 'bytedance-seed/seedream-4.5',
      messages: [
        { role: 'user', content: prompt },
      ],
      modalities: ['image'],
    }),
  })

  if (!res.ok) {
    const errText = await res.text()
    return Response.json({ error: `Image generation failed: ${res.status} ${errText}` }, { status: 500 })
  }

  const data = await res.json() as any
  const images = data.choices?.[0]?.message?.images
  const imageUrl = images?.[0]?.image_url?.url ?? null

  if (!imageUrl) {
    return Response.json({ error: 'No image returned from model' }, { status: 500 })
  }

  return Response.json({ imageUrl })
}
