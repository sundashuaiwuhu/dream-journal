import type { DreamEntry } from '@/lib/types'

const ENTRIES_KEY = 'dream-journal:entries'
const QUOTA_KEY = 'dream-journal:quota'

export function getAllEntries(): DreamEntry[] {
  if (typeof window === 'undefined') return []
  const raw = localStorage.getItem(ENTRIES_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as DreamEntry[]
  } catch {
    return []
  }
}

export function getEntry(id: string): DreamEntry | undefined {
  return getAllEntries().find((e) => e.id === id)
}

export function saveEntry(entry: DreamEntry): void {
  if (typeof window === 'undefined') return
  const entries = getAllEntries()
  const idx = entries.findIndex((e) => e.id === entry.id)
  if (idx >= 0) {
    entries[idx] = entry
  } else {
    entries.push(entry)
  }
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries))
}

export function deleteEntry(id: string): void {
  if (typeof window === 'undefined') return
  const entries = getAllEntries().filter((e) => e.id !== id)
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries))
}

export function getQuota(): { illustrationsUsed: number; illustrationsLimit: number; quotaResetAt: number; plan: 'free' | 'pro' } {
  if (typeof window === 'undefined') return { illustrationsUsed: 0, illustrationsLimit: 3, quotaResetAt: nextMonthReset(), plan: 'free' }
  const raw = localStorage.getItem(QUOTA_KEY)
  const defaults = { illustrationsUsed: 0, illustrationsLimit: 3, quotaResetAt: nextMonthReset(), plan: 'free' as const }
  if (!raw) return defaults
  try {
    const parsed = JSON.parse(raw)
    if (Date.now() > parsed.quotaResetAt) return defaults
    return { ...defaults, ...parsed }
  } catch {
    return defaults
  }
}

export function incrementQuota(): void {
  if (typeof window === 'undefined') return
  const q = getQuota()
  q.illustrationsUsed += 1
  localStorage.setItem(QUOTA_KEY, JSON.stringify(q))
}

export function hasIllustrationQuota(): boolean {
  const q = getQuota()
  return q.illustrationsUsed < q.illustrationsLimit
}

function nextMonthReset(): number {
  const d = new Date()
  d.setMonth(d.getMonth() + 1)
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}
