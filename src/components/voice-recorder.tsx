'use client'

import { RippleIcon } from '@/components/ripple-icon'

interface VoiceRecorderProps {
  elapsed: number
  interimText: string
  onStop: () => void
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

export function VoiceRecorder({ elapsed, interimText, onStop }: VoiceRecorderProps) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 text-center px-6">
      <RippleIcon active size={120} className="mb-6" />

      <span className="text-3xl font-light tracking-wider text-ocean-coral mb-2">
        {formatTime(elapsed)}
      </span>

      <p className="text-sm text-ocean-text mb-1">Listening to your dream...</p>
      <p className="text-xs text-ocean-text-muted mb-7">Take your time, there&apos;s no rush</p>

      {interimText && (
        <div className="max-w-[320px] w-full bg-ocean-card rounded-xl p-4 border border-ocean-border mb-6 animate-fade-in-up">
          <p className="text-xs text-ocean-text-secondary leading-relaxed italic font-serif">
            &ldquo;{interimText}&rdquo;
          </p>
        </div>
      )}

      <button
        onClick={onStop}
        className="flex items-center gap-2 py-3 px-9 rounded-3xl border border-[rgba(200,160,160,0.3)] bg-white/80 text-ocean-coral text-sm font-medium hover:bg-white transition-colors"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="#c08080">
          <rect x="6" y="6" width="12" height="12" rx="1"/>
        </svg>
        Stop recording
      </button>
    </div>
  )
}
