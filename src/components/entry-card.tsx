import type { DreamEntry } from '@/lib/types'

interface EntryCardProps {
  entry: DreamEntry
  onClick: () => void
}

export function EntryCard({ entry, onClick }: EntryCardProps) {
  const date = new Date(entry.createdAt)
  const dateStr = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  })
  const preview = entry.rawText.length > 80 ? entry.rawText.slice(0, 80) + '...' : entry.rawText

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-4 p-4 rounded-xl bg-ocean-card border border-ocean-border text-left hover:bg-white/90 transition-colors"
    >
      <div className="w-12 h-12 rounded-xl bg-ocean-accent/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
        {entry.illustrationUrl ? (
          <img src={entry.illustrationUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <span className="text-lg">🌙</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-ocean-text truncate font-serif italic">
          &ldquo;{preview}&rdquo;
        </p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-ocean-text-muted">{dateStr}</span>
          {entry.inputType === 'voice' && (
            <span className="text-[10px] text-ocean-text-muted bg-ocean-accent/5 px-1.5 py-0.5 rounded">🎙️</span>
          )}
          <span className="text-[10px] text-ocean-text-muted bg-ocean-accent/5 px-1.5 py-0.5 rounded">
            {entry.themes[0]}
          </span>
        </div>
      </div>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a0b8cc" strokeWidth="2" strokeLinecap="round">
        <polyline points="9 18 15 12 9 6"/>
      </svg>
    </button>
  )
}
