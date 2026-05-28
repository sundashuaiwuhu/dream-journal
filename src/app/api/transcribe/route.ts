import { openai } from '@/lib/openai'

export async function POST(request: Request) {
  const formData = await request.formData()
  const audioFile = formData.get('audio') as File

  if (!audioFile) {
    return Response.json({ error: 'No audio file provided' }, { status: 400 })
  }

  const transcription = await openai.audio.transcriptions.create({
    model: 'whisper-1',
    file: audioFile,
    language: 'en',
  })

  return Response.json({ text: transcription.text })
}
