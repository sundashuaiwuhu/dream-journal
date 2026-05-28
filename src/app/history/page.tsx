'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { getAllEntries } from '@/lib/storage'
import { EntryCard } from '@/components/entry-card'
import type { DreamEntry } from '@/lib/types'

export default function HistoryPage() {
  const router = useRouter()
  const [entries, setEntries] = useState<DreamEntry[]>([])

  useEffect(() => {
    setEntries(getAllEntries().sort((a, b) => b.createdAt - a.createdAt))
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-ocean-bg-start via-ocean-bg-mid to-ocean-bg-end">
      <header className="flex items-center justify-between px-6 py-4">
        <Link href="/" className="text-xs text-ocean-text-secondary hover:text-ocean-text transition-colors">
          ← Back
        </Link>
        <span className="text-xs font-medium text-ocean-text-secondary">Dream Journal</span>
        <span className="text-xs text-ocean-text-muted">
          {entries.length} dream{entries.length !== 1 ? 's' : ''}
        </span>
      </header>

      <main className="flex-1 px-6 max-w-lg mx-auto w-full">
        <h1 className="text-lg font-medium text-ocean-text mb-1">Dream History</h1>
        <p className="text-xs text-ocean-text-muted mb-6">Your recorded dreams and their meanings</p>

        {entries.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-ocean-text-muted text-sm mb-4">No dreams recorded yet</p>
            <Link
              href="/"
              className="inline-block py-2.5 px-6 rounded-3xl bg-ocean-accent/10 text-ocean-text text-sm"
            >
              Record your first dream
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3 pb-8">
            {entries.map((entry) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                onClick={() => router.push(`/explore/${entry.id}`)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
