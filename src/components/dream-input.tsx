'use client'

import { RippleIcon } from '@/components/ripple-icon'

interface DreamInputProps {
  onRecord: () => void
  onType: () => void
  entryCount: number
}

export function DreamInput({ onRecord, onType, entryCount }: DreamInputProps) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 text-center px-6">
      <RippleIcon active={false} className="mb-7" />

      <h1 className="text-lg font-medium text-ocean-text mb-1">
        Good morning. How did you sleep?
      </h1>
      <p className="text-sm text-ocean-text-secondary mb-9">
        Capture your dream while it&apos;s still fresh
      </p>

      <div className="flex gap-4 w-full max-w-[320px]">
        <button
          onClick={onRecord}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl border border-ocean-border bg-ocean-card text-ocean-text text-sm font-medium hover:bg-white/90 transition-colors"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7aa8c0" strokeWidth="2" strokeLinecap="round">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
            <line x1="12" y1="19" x2="12" y2="23"/>
          </svg>
          Record
        </button>
        <button
          onClick={onType}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl border border-ocean-border bg-ocean-card text-ocean-text text-sm font-medium hover:bg-white/90 transition-colors"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7aa8c0" strokeWidth="2" strokeLinecap="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
          Type
        </button>
      </div>

      <p className="text-xs text-ocean-text-muted mt-4">
        {entryCount > 0 ? `${entryCount} dream${entryCount > 1 ? 's' : ''} recorded` : 'Your dreams are private and encrypted'}
      </p>
    </div>
  )
}
