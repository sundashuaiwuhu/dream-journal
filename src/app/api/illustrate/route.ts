import { openai } from '@/lib/openai'

export async function POST(request: Request) {
  const body = await request.json()
  const { prompt } = body

  if (!prompt || prompt.trim().length === 0) {
    return Response.json({ error: 'No prompt provided' }, { status: 400 })
  }

  const response = await openai.images.generate({
    model: 'dall-e-3',
    prompt,
    n: 1,
    size: '1024x1024',
    quality: 'standard',
  })

  const imageUrl = response.data?.[0]?.url ?? null

  return Response.json({ imageUrl })
}
