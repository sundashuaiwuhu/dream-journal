'use client'

import { useState } from 'react'
import type { TarotReading, AstrologyReading, EasternReading } from '@/lib/types'

const READING_META = {
  tarot: { emoji: '🔮', label: 'Tarot', desc: '3-card spread' },
  astrology: { emoji: '🌌', label: 'Astrology', desc: 'Transit reading' },
  eastern: { emoji: '☯️', label: 'Elements', desc: '5-element analysis' },
} as const

type ReadingResult = TarotReading | AstrologyReading | EasternReading

interface PaidReadingProps {
  type: keyof typeof READING_META
  dreamText: string
  onResult: (result: ReadingResult) => void
}

export function PaidReading({ type, dreamText, onResult }: PaidReadingProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const m = READING_META[type]

  const handleClick = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dreamText, type }),
      })
      if (!res.ok) throw new Error('Failed to get reading')
      const data = await res.json()
      onResult(data)
    } catch (e) {
      setError('Failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className="flex flex-col items-center gap-1 p-3 rounded-xl bg-ocean-card border border-ocean-border text-center transition-all hover:border-ocean-accent hover:shadow-sm disabled:opacity-50 disabled:cursor-wait"
    >
      <span className="text-xl">{loading ? '⏳' : m.emoji}</span>
      <span className="text-xs font-medium text-ocean-text">{loading ? 'Reading...' : m.label}</span>
      <span className="text-[10px] text-ocean-text-muted">{error || m.desc}</span>
    </button>
  )
}
