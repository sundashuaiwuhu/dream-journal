'use client'

import { useState } from 'react'
import type { DreamEntry, TarotReading, AstrologyReading, EasternReading } from '@/lib/types'
import { PaywallBanner } from '@/components/paywall-banner'
import { PaidReading } from '@/components/paid-reading'
import { saveEntry } from '@/lib/storage'

interface DreamResultProps {
  entry: DreamEntry
  onNewDream: () => void
}

export function DreamResult({ entry, onNewDream }: DreamResultProps) {
  const [readings, setReadings] = useState({
    tarot: entry.interpretations.tarot,
    astrology: entry.interpretations.astrology,
    eastern: entry.interpretations.eastern,
  })

  const storeReading = (type: keyof typeof readings, result: TarotReading | AstrologyReading | EasternReading) => {
    setReadings((prev) => ({ ...prev, [type]: result }))
    entry.interpretations[type] = result as any
    saveEntry(entry)
  }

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

      {/* Deeper Insights */}
      <div className="w-full mb-8">
        <h3 className="text-sm font-medium text-ocean-text mb-3">Deeper Insights</h3>

        {/* Tarot */}
        {readings.tarot ? (
          <ReadingCard title="🔮 Tarot Reading">
            <div className="flex flex-col gap-3">
              {(readings.tarot as TarotReading).cards.map((card, i) => (
                <div key={i} className="flex gap-3">
                  <span className="text-lg shrink-0">{['🌙', '⭐', '☀️'][i]}</span>
                  <div>
                    <p className="text-xs font-medium text-ocean-text">{card.name} <span className="text-ocean-text-muted">({card.position})</span></p>
                    <p className="text-xs text-ocean-text-secondary leading-relaxed">{card.meaning}</p>
                  </div>
                </div>
              ))}
              <p className="text-xs text-ocean-text-secondary leading-relaxed mt-1 pt-2 border-t border-ocean-border">
                {(readings.tarot as TarotReading).synthesis}
              </p>
            </div>
          </ReadingCard>
        ) : (
          <div className="grid grid-cols-3 gap-3 mb-3">
            <PaidReading type="tarot" dreamText={entry.rawText} onResult={(r) => storeReading('tarot', r)} />
            <PaidReading type="astrology" dreamText={entry.rawText} onResult={(r) => storeReading('astrology', r)} />
            <PaidReading type="eastern" dreamText={entry.rawText} onResult={(r) => storeReading('eastern', r)} />
          </div>
        )}

        {/* Astrology */}
        {readings.astrology && (
          <ReadingCard title="🌌 Astrology Reading" className="mt-3">
            <div className="flex flex-col gap-2">
              {(readings.astrology as AstrologyReading).transits.map((t, i) => (
                <p key={i} className="text-xs text-ocean-text-secondary">
                  <span className="font-medium text-ocean-text">{t.planet}</span> {t.aspect} — {t.meaning}
                </p>
              ))}
              <p className="text-xs text-ocean-text-secondary leading-relaxed mt-1 pt-2 border-t border-ocean-border">
                {(readings.astrology as AstrologyReading).reading}
              </p>
            </div>
          </ReadingCard>
        )}

        {/* Eastern */}
        {readings.eastern && (
          <ReadingCard title="☯️ Five Elements Reading" className="mt-3">
            <p className="text-xs text-ocean-text mb-1"><span className="font-medium">Day Pillar:</span> {(readings.eastern as EasternReading).dayPillar}</p>
            <p className="text-xs text-ocean-text mb-2"><span className="font-medium">Elements:</span> {(readings.eastern as EasternReading).elements}</p>
            <p className="text-xs text-ocean-text-secondary leading-relaxed">
              {(readings.eastern as EasternReading).reading}
            </p>
          </ReadingCard>
        )}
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

function ReadingCard({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`w-full bg-ocean-card rounded-2xl p-5 border border-ocean-border ${className}`}>
      <h4 className="text-sm font-medium text-ocean-text mb-3">{title}</h4>
      {children}
    </div>
  )
}
