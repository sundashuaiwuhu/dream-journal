'use client'

const READING_META = {
  tarot: { emoji: '🔮', label: 'Tarot', desc: '3-card spread' },
  astrology: { emoji: '🌌', label: 'Astrology', desc: 'Transit reading' },
  eastern: { emoji: '☯️', label: 'Elements', desc: '5-element analysis' },
} as const

interface PaidReadingProps {
  type: keyof typeof READING_META
}

export function PaidReading({ type }: PaidReadingProps) {
  const m = READING_META[type]
  return (
    <button
      disabled
      className="flex flex-col items-center gap-1 p-3 rounded-xl bg-ocean-card border border-ocean-border text-center opacity-50 cursor-not-allowed transition-opacity"
    >
      <span className="text-xl">{m.emoji}</span>
      <span className="text-xs font-medium text-ocean-text">{m.label}</span>
      <span className="text-[10px] text-ocean-text-muted">{m.desc}</span>
    </button>
  )
}
