'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useDreamEntry } from '@/hooks/use-dream-entry'
import { useDreamRecorder } from '@/hooks/use-dream-recorder'
import { DreamInput } from '@/components/dream-input'
import { VoiceRecorder } from '@/components/voice-recorder'
import { TextEditor } from '@/components/text-editor'
import { ProcessingView } from '@/components/processing-view'
import { DreamResult } from '@/components/dream-result'
import { getEntry } from '@/lib/storage'

export default function Home() {
  const { state, entries, startRecording, startWriting, cancelWriting, submitDream, goToIdle } = useDreamEntry()
  const recorder = useDreamRecorder()
  const [elapsed, setElapsed] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (recorder.isRecording) {
      timerRef.current = setInterval(() => setElapsed((t) => t + 1), 1000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
      setElapsed(0)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [recorder.isRecording])

  const handleRecord = () => {
    startRecording()
    recorder.start()
  }

  const handleStopRecording = async () => {
    const text = await recorder.stop()
    if (text.trim()) {
      await submitDream(text, 'voice')
    } else {
      goToIdle()
    }
  }

  const handleSubmitText = async (text: string) => {
    await submitDream(text, 'text')
  }

  if (state.mode === 'recording') {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="flex items-center justify-between px-6 py-4">
          <span className="text-xs font-medium text-ocean-text-secondary">Dream Journal</span>
          <span className="text-xs font-medium text-ocean-coral">● REC</span>
        </header>
        <VoiceRecorder
          elapsed={elapsed}
          interimText={recorder.interimTranscript}
          onStop={handleStopRecording}
        />
      </div>
    )
  }

  if (state.mode === 'writing') {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="flex items-center justify-between px-6 py-4">
          <span className="text-xs font-medium text-ocean-text-secondary">Dream Journal</span>
          <button onClick={cancelWriting} className="text-xs text-ocean-text-secondary">Cancel</button>
        </header>
        <TextEditor
          initialText={state.draftText}
          onSubmit={handleSubmitText}
          onCancel={cancelWriting}
        />
      </div>
    )
  }

  if (state.mode === 'processing') {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="flex items-center justify-between px-6 py-4">
          <span className="text-xs font-medium text-ocean-text-secondary">Dream Journal</span>
        </header>
        <ProcessingView
          step={state.step}
          totalSteps={state.totalSteps}
          stepLabel={state.stepLabel}
          inputType={state.inputType}
        />
      </div>
    )
  }

  if (state.mode === 'result') {
    const entry = getEntry(state.entryId)
    if (!entry) {
      goToIdle()
      return null
    }
    return (
      <div className="min-h-screen flex flex-col">
        <header className="flex items-center justify-between px-6 py-4">
          <span className="text-xs font-medium text-ocean-text-secondary">Dream Journal</span>
          <Link href="/history" className="text-xs text-ocean-text-secondary hover:text-ocean-text transition-colors">
            History
          </Link>
        </header>
        <DreamResult entry={entry} onNewDream={goToIdle} />
      </div>
    )
  }

  // IDLE state
  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex items-center justify-between px-6 py-4">
        <span className="text-xs font-medium text-ocean-text-secondary">Dream Journal</span>
        <Link href="/history" className="text-xs text-ocean-text-secondary hover:text-ocean-text transition-colors">
          {entries.length > 0 ? `${entries.length} entries` : 'History'}
        </Link>
      </header>
      <DreamInput
        onRecord={handleRecord}
        onType={() => startWriting()}
        entryCount={entries.length}
      />
    </div>
  )
}
