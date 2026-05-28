'use client'

import { useState, useCallback } from 'react'
import type { AppState, DreamEntry, AnalyzeResult } from '@/lib/types'
import { saveEntry, getAllEntries, hasIllustrationQuota, incrementQuota } from '@/lib/storage'

export function useDreamEntry() {
  const [state, setState] = useState<AppState>({ mode: 'idle' })
  const [entries, setEntries] = useState<DreamEntry[]>(() => getAllEntries())

  const refreshEntries = useCallback(() => {
    setEntries(getAllEntries())
  }, [])

  const startRecording = useCallback(() => {
    setState({ mode: 'recording' })
  }, [])

  const startWriting = useCallback((draftText?: string) => {
    setState({ mode: 'writing', draftText: draftText ?? '' })
  }, [])

  const cancelWriting = useCallback(() => {
    setState({ mode: 'idle' })
  }, [])

  const submitDream = useCallback(async (text: string, inputType: 'voice' | 'text') => {
    const entryId = crypto.randomUUID()
    const totalSteps = 3
    const voiceLabels = ['Transcribing your dream...', 'Uncovering hidden meanings...', 'Painting your dreamscape...']
    const textLabels = ['Reading your dream...', 'Uncovering hidden meanings...', 'Painting your dreamscape...']
    const labels = inputType === 'voice' ? voiceLabels : textLabels

    // Step 0: Initial transition
    setState({ mode: 'processing', inputType, dreamText: text, step: 0, totalSteps, stepLabel: labels[0] })

    // Brief delay so the user sees step 0
    await new Promise((r) => setTimeout(r, 600))

    // Step 1: Analyze with GPT-4o
    setState({ mode: 'processing', inputType, dreamText: text, step: 1, totalSteps, stepLabel: labels[1] })

    const analyzeRes = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dreamText: text }),
    })

    if (!analyzeRes.ok) {
      const err = await analyzeRes.json()
      setState({ mode: 'idle' })
      return
    }

    const analyzeData: AnalyzeResult = await analyzeRes.json()

    // Step 2: Illustrate with DALL-E (if quota available)
    let illustrationUrl: string | null = null
    const hasQuota = hasIllustrationQuota()

    if (hasQuota) {
      setState({ mode: 'processing', inputType, dreamText: text, step: 2, totalSteps, stepLabel: labels[2] })

      const illustrateRes = await fetch('/api/illustrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: analyzeData.illustrationPrompt }),
      })

      if (illustrateRes.ok) {
        const illustrateData = await illustrateRes.json()
        illustrationUrl = illustrateData.imageUrl
        incrementQuota()
      }
    }

    const entry: DreamEntry = {
      id: entryId,
      inputType,
      rawText: text,
      analysis: analyzeData.analysis,
      themes: analyzeData.themes,
      illustrationUrl,
      illustrationPrompt: analyzeData.illustrationPrompt,
      interpretations: { basic: analyzeData.analysis },
      createdAt: Date.now(),
    }

    saveEntry(entry)
    refreshEntries()
    setState({ mode: 'result', entryId })
  }, [refreshEntries])

  const goToIdle = useCallback(() => {
    setState({ mode: 'idle' })
  }, [])

  const viewEntry = useCallback((entryId: string) => {
    setState({ mode: 'result', entryId })
  }, [])

  return {
    state,
    entries,
    startRecording,
    startWriting,
    cancelWriting,
    submitDream,
    goToIdle,
    viewEntry,
    refreshEntries,
  }
}
