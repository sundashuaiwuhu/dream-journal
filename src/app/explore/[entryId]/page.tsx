'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { getEntry } from '@/lib/storage'
import { DreamResult } from '@/components/dream-result'
import type { DreamEntry } from '@/lib/types'

export default function ExplorePage() {
  const params = useParams()
  const router = useRouter()
  const entryId = params.entryId as string
  const [entry, setEntry] = useState<DreamEntry | null>(null)

  useEffect(() => {
    const found = getEntry(entryId)
    setEntry(found ?? null)
  }, [entryId])

  if (!entry) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-ocean-bg-start via-ocean-bg-mid to-ocean-bg-end">
        <p className="text-ocean-text-secondary text-sm">Dream not found</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-ocean-bg-start via-ocean-bg-mid to-ocean-bg-end">
      <header className="flex items-center px-6 py-4">
        <button onClick={() => router.back()} className="text-xs text-ocean-text-secondary hover:text-ocean-text transition-colors">
          ← Back
        </button>
      </header>
      <DreamResult entry={entry} onNewDream={() => router.push('/')} />
    </div>
  )
}
