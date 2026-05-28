'use client'

import type { DreamEntry } from '@/lib/types'
import { PaywallBanner } from '@/components/paywall-banner'
import { PaidReading } from '@/components/paid-reading'

interface DreamResultProps {
  entry: DreamEntry
  onNewDream: () => void
}

export function DreamResult({ entry, onNewDream }: DreamResultProps) {
  return (
    <div className="flex flex-col items-center px-6 py-8 max-w-lg mx-auto w-full animate-fade-in-up">
      {/* Illustration */}
      <div className="w-full aspect-square rounded-2xl overflow-hidden mb-6 bg-ocean-border relative">
        {entry.illustrationUrl ? (
          <img
            src={entry.illustrationUrl}
            alt="Dream illustration"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-ocean-bg-mid to-ocean-bg-end p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-ocean-accent/20 mb-4 flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#88b8d8" strokeWidth="1.5" strokeLinecap="round">
                <circle cx="12" cy="12" r="10"/>
                <path d="M2 12h20"/>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
              </svg>
            </div>
            <p className="text-ocean-text-secondary text-sm">Illustration quota used up this month</p>
          </div>
        )}
      </div>

      {!entry.illustrationUrl && <PaywallBanner />}

      {/* Themes */}
      <div className="flex flex-wrap gap-2 justify-center mb-6">
        {entry.themes.map((theme) => (
          <span
            key={theme}
            className="px-3 py-1 rounded-full bg-ocean-accent/10 text-ocean-text text-xs font-medium"
          >
            {theme}
          </span>
        ))}
      </div>

      {/* Analysis */}
      <div className="w-full bg-ocean-card rounded-2xl p-5 border border-ocean-border mb-6">
        <h3 className="text-sm font-medium text-ocean-text mb-2">Dream Analysis</h3>
        <p className="text-sm text-ocean-text-secondary leading-relaxed whitespace-pre-line">
          {entry.analysis}
        </p>
      </div>

      {/* Paid reading teasers */}
      <div className="w-full mb-8">
        <h3 className="text-sm font-medium text-ocean-text mb-3">Deeper Insights</h3>
        <div className="grid grid-cols-3 gap-3">
          <PaidReading type="tarot" />
          <PaidReading type="astrology" />
          <PaidReading type="eastern" />
        </div>
      </div>

      {/* New dream button */}
      <button
        onClick={onNewDream}
        className="py-3 px-8 rounded-3xl bg-gradient-to-r from-ocean-accent to-ocean-accent-deep text-white text-sm font-medium shadow-[0_2px_12px_rgba(130,175,210,0.25)]"
      >
        Record another dream
      </button>
    </div>
  )
}
