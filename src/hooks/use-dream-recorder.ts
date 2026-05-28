'use client'

import { useState, useRef, useCallback, useEffect } from 'react'

interface UseDreamRecorderReturn {
  isRecording: boolean
  interimTranscript: string
  finalTranscript: string
  error: string | null
  start: () => void
  stop: () => Promise<string>
  isSupported: boolean
}

export function useDreamRecorder(): UseDreamRecorderReturn {
  const [isRecording, setIsRecording] = useState(false)
  const [interimTranscript, setInterimTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSupported, setIsSupported] = useState(false)

  const recognitionRef = useRef<any>(null)
  const finalTextRef = useRef<string[]>([])
  const resolveRef = useRef<((text: string) => void) | null>(null)
  const shouldRestartRef = useRef(false)

  useEffect(() => {
    setIsSupported(
      'SpeechRecognition' in window || 'webkitSpeechRecognition' in window
    )
  }, [])

  const createRecognition = useCallback(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SR()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onresult = (event: any) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          finalTextRef.current.push(result[0].transcript)
        } else {
          interim += result[0].transcript
        }
      }
      setInterimTranscript(interim)
    }

    recognition.onerror = (event: any) => {
      if (event.error === 'not-allowed') {
        setError('Microphone access denied')
        setIsRecording(false)
      } else if (event.error !== 'no-speech') {
        setError(event.error)
      }
    }

    recognition.onend = () => {
      if (shouldRestartRef.current) {
        try {
          recognition.start()
        } catch {
          setIsRecording(false)
          shouldRestartRef.current = false
        }
      } else {
        setIsRecording(false)
        if (resolveRef.current) {
          const fullText = finalTextRef.current.join(' ').trim()
          resolveRef.current(fullText)
          resolveRef.current = null
        }
      }
    }

    return recognition
  }, [])

  const start = useCallback(() => {
    if (!isSupported) return
    setError(null)
    setInterimTranscript('')
    finalTextRef.current = []
    shouldRestartRef.current = true
    try {
      const recognition = createRecognition()
      recognitionRef.current = recognition
      recognition.start()
      setIsRecording(true)
    } catch {
      setError('Failed to start recording')
    }
  }, [isSupported, createRecognition])

  const stop = useCallback((): Promise<string> => {
    return new Promise((resolve) => {
      shouldRestartRef.current = false
      resolveRef.current = resolve
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      } else {
        setIsRecording(false)
        resolve(finalTextRef.current.join(' ').trim())
      }
    })
  }, [])

  return {
    isRecording,
    interimTranscript,
    finalTranscript: finalTextRef.current.join(' ').trim(),
    error,
    start,
    stop,
    isSupported,
  }
}
