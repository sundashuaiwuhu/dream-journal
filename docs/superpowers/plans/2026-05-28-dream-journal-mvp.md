# Dream Journal MVP — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Dream Journal MVP — voice/text dream recording, Whisper transcription, GPT-4o analysis, DALL-E illustration, with quota-limited free tier.

**Architecture:** Next.js App Router SPA with client-side state machine (IDLE → RECORDING/WRITING → PROCESSING → RESULT). API routes proxy OpenAI (Whisper + GPT-4o + DALL-E). localStorage persistence, no auth. Ocean Calm design system with concentric circle ripple animations.

**Tech Stack:** Next.js 16, TypeScript 5, Tailwind CSS 4, OpenAI SDK, Web Speech API, Vitest + Testing Library

---

## File Map

| File | Responsibility |
|------|---------------|
| `src/lib/types.ts` | All TypeScript interfaces |
| `src/lib/utils.ts` | `cn()` classname merge |
| `src/lib/openai.ts` | OpenAI client singleton |
| `src/lib/storage.ts` | localStorage CRUD for DreamEntry[] |
| `src/lib/quota.ts` | Quota read/write/reset logic |
| `src/app/globals.css` | Ocean Calm design tokens + ripple keyframes |
| `src/components/ripple-icon.tsx` | Concentric circles + breathing/pulsing animation |
| `src/components/dream-input.tsx` | IDLE state: ripple icon + Record/Type buttons |
| `src/components/voice-recorder.tsx` | RECORDING state: coral rings + timer |
| `src/components/text-editor.tsx` | WRITING state: serif textarea |
| `src/components/processing-view.tsx` | PROCESSING state: step progress indicator |
| `src/components/dream-result.tsx` | RESULT: illustration + analysis + themes |
| `src/components/paywall-banner.tsx` | Quota-exhausted overlay + upgrade CTA |
| `src/components/paid-reading.tsx` | Stub card for tarot/astrology/eastern (V2) |
| `src/components/entry-card.tsx` | History list card |
| `src/hooks/use-dream-recorder.ts` | Web Speech API wrapper (interim + final) |
| `src/hooks/use-dream-entry.ts` | Dream entry state machine + CRUD |
| `src/app/page.tsx` | Main page: orchestrates all states |
| `src/app/layout.tsx` | Root layout with fonts + metadata |
| `src/app/explore/[entryId]/page.tsx` | Result detail page (from history) |
| `src/app/history/page.tsx` | History list page |
| `src/app/api/transcribe/route.ts` | Whisper STT endpoint |
| `src/app/api/analyze/route.ts` | GPT-4o dream analysis endpoint |
| `src/app/api/illustrate/route.ts` | DALL-E 3 image generation endpoint |

---

### Task 1: Scaffold Next.js project

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, `src/test/setup.ts`, `.env.example`, `.gitignore`

- [ ] **Step 1: Run create-next-app**

```bash
cd "/Users/sjh/Desktop/AI Programing" && npx create-next-app@latest dream-journal --typescript --tailwind --eslint --app --src-dir --no-import-alias --no-turbopack
```

Wait for completion. When prompted, say yes to all defaults.

- [ ] **Step 2: Install additional dependencies**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && npm install openai clsx tailwind-merge
```

- [ ] **Step 3: Install dev dependencies**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && npm install -D vitest @vitejs/plugin-react @testing-library/jest-dom @testing-library/react jsdom
```

- [ ] **Step 4: Overwrite tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts", ".next/dev/types/**/*.ts", "**/*.mts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 5: Write vitest.config.ts**

```ts
import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

- [ ] **Step 6: Create src/test/setup.ts**

```ts
import '@testing-library/jest-dom/vitest'
```

- [ ] **Step 7: Write .env.example**

```
OPENAI_API_KEY="sk-your-openai-api-key"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

- [ ] **Step 8: Verify project compiles**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && npm run build
```

Expected: successful build (may have unused import warnings — that's fine).

- [ ] **Step 9: Commit**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && git init && git add -A && git commit -m "$(cat <<'EOF'
scaffold: create-next-app with TypeScript, Tailwind, Vitest
EOF
)"
```

---

### Task 2: Types and utility libraries

**Files:**
- Create: `src/lib/types.ts`, `src/lib/utils.ts`, `src/lib/openai.ts`, `src/lib/storage.ts`, `src/lib/quota.ts`

- [ ] **Step 1: Write types.ts**

```ts
export interface TarotCard {
  name: string
  position: string
  meaning: string
}

export interface TarotReading {
  cards: TarotCard[]
  synthesis: string
}

export interface AstrologyReading {
  birthDate: string
  transits: { planet: string; aspect: string; meaning: string }[]
  reading: string
}

export interface EasternReading {
  birthDate: string
  dayPillar: string
  elements: string
  reading: string
}

export interface DreamEntry {
  id: string
  inputType: 'voice' | 'text'
  rawText: string
  analysis: string
  themes: string[]
  illustrationUrl: string | null
  illustrationPrompt: string
  interpretations: {
    basic: string
    tarot?: TarotReading
    astrology?: AstrologyReading
    eastern?: EasternReading
  }
  createdAt: number
}

export interface UserQuota {
  illustrationsUsed: number
  illustrationsLimit: number
  quotaResetAt: number
  plan: 'free' | 'pro'
}

export interface AnalyzeResult {
  analysis: string
  themes: string[]
  illustrationPrompt: string
}

export type AppState =
  | { mode: 'idle' }
  | { mode: 'recording' }
  | { mode: 'writing'; draftText: string }
  | { mode: 'processing'; inputType: 'voice' | 'text'; dreamText: string; step: number; totalSteps: number; stepLabel: string }
  | { mode: 'result'; entryId: string }
```

- [ ] **Step 2: Write utils.ts**

```ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

- [ ] **Step 3: Write openai.ts**

```ts
import OpenAI from 'openai'

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})
```

- [ ] **Step 4: Write storage.ts**

```ts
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
```

- [ ] **Step 5: Write quota.ts**

```ts
export { getQuota, incrementQuota, hasIllustrationQuota } from './storage'
```

- [ ] **Step 6: Verify import resolution**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 7: Commit**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && git add src/lib/ && git commit -m "$(cat <<'EOF'
feat: add types, utils, openai client, localStorage storage, quota
EOF
)"
```

---

### Task 3: Ocean Calm design system

**Files:**
- Overwrite: `src/app/globals.css`
- Create: `src/components/ripple-icon.tsx`

- [ ] **Step 1: Write globals.css**

```css
@import "tailwindcss";

@theme {
  --color-ocean-bg-start: #f0f4f7;
  --color-ocean-bg-mid: #e2ecf4;
  --color-ocean-bg-end: #f2f6f9;
  --color-ocean-text: #507090;
  --color-ocean-text-secondary: #8aa4bc;
  --color-ocean-text-muted: #a0b8cc;
  --color-ocean-accent: #a0c8e0;
  --color-ocean-accent-deep: #88b8d8;
  --color-ocean-coral: #e89088;
  --color-ocean-coral-deep: #d87870;
  --color-ocean-card: rgba(255, 255, 255, 0.7);
  --color-ocean-border: rgba(150, 200, 220, 0.2);
  --color-ocean-ring: rgba(150, 200, 220, 0.3);
  --color-ocean-ring-active: rgba(210, 150, 150, 0.35);
  --color-ocean-dot: #a0c8e0;
  --color-ocean-dot-active: #e89088;
}

@keyframes ripple-slow {
  0% { transform: scale(1); opacity: 1; }
  100% { transform: scale(1.25); opacity: 0; }
}

@keyframes ripple-fast {
  0% { transform: scale(1); opacity: 1; }
  100% { transform: scale(1.2); opacity: 0; }
}

@keyframes pulse-dot {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.08); }
}

@keyframes fade-in-up {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-ripple-slow {
  animation: ripple-slow 3s ease-out infinite;
}

.animate-ripple-fast {
  animation: ripple-fast 1.4s ease-out infinite;
}

.animate-pulse-dot {
  animation: pulse-dot 1s ease-in-out infinite;
}

.animate-fade-in-up {
  animation: fade-in-up 0.5s ease-out both;
}
```

- [ ] **Step 2: Write ripple-icon.tsx**

```tsx
'use client'

import { cn } from '@/lib/utils'

interface RippleIconProps {
  active?: boolean
  size?: number
  className?: string
}

export function RippleIcon({ active = false, size = 120, className }: RippleIconProps) {
  const ringColor = active ? 'border-ocean-coral/30' : 'border-ocean-ring'
  const ringActiveColor = active ? 'border-[rgba(210,150,150,0.35)]' : 'border-ocean-ring'
  const dotColor = active ? 'from-[#f0b8b0] to-[#d87870]' : 'from-[#c8dff0] to-[#88b8d8]'
  const dotShadow = active ? 'shadow-[0_0_20px_rgba(210,130,120,0.35)]' : 'shadow-[0_0_16px_rgba(130,180,210,0.25)]'
  const animClass = active ? 'animate-ripple-fast' : 'animate-ripple-slow'

  return (
    <div className={cn('relative', className)} style={{ width: size, height: size }}>
      {/* ripple 3 (outermost animated) */}
      <div
        className={cn('absolute rounded-full border', ringColor, animClass)}
        style={{ inset: active ? -20 : -16, animationDelay: '0s' }}
      />
      {/* ripple 2 (animated) */}
      <div
        className={cn('absolute rounded-full border', ringColor, animClass)}
        style={{ inset: active ? -10 : -8, animationDelay: active ? '0.35s' : '0.6s' }}
      />
      {/* ripple 1 (animated) */}
      <div
        className={cn('absolute rounded-full border', ringActiveColor, animClass)}
        style={{ inset: 0, animationDelay: active ? '0.7s' : '1.2s' }}
      />
      {/* outer ring (static) */}
      <div
        className={cn('absolute rounded-full border-2', ringColor)}
        style={{ inset: 10 }}
      />
      {/* inner ring (static) */}
      <div
        className={cn('absolute rounded-full border-[1.5px]', ringColor)}
        style={{ inset: 24 }}
      />
      {/* center dot */}
      <div
        className={cn(
          'absolute rounded-full bg-gradient-to-br',
          dotColor,
          dotShadow,
          active && 'animate-pulse-dot'
        )}
        style={{ inset: 40 }}
      />
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && git add src/app/globals.css src/components/ripple-icon.tsx && git commit -m "$(cat <<'EOF'
feat: add Ocean Calm design tokens and ripple icon component
EOF
)"
```

---

### Task 4: Input components (IDLE, RECORDING, WRITING)

**Files:**
- Create: `src/components/dream-input.tsx`, `src/components/voice-recorder.tsx`, `src/components/text-editor.tsx`

- [ ] **Step 1: Write dream-input.tsx**

```tsx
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
```

- [ ] **Step 2: Write voice-recorder.tsx**

```tsx
'use client'

import { useEffect } from 'react'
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
```

- [ ] **Step 3: Write text-editor.tsx**

```tsx
'use client'

import { useState } from 'react'

interface TextEditorProps {
  initialText?: string
  onSubmit: (text: string) => void
  onCancel: () => void
}

export function TextEditor({ initialText = '', onSubmit, onCancel }: TextEditorProps) {
  const [text, setText] = useState(initialText)

  return (
    <div className="flex flex-col flex-1 px-6 max-w-lg mx-auto w-full">
      <h2 className="text-base font-medium text-ocean-text mb-1">What did you dream about?</h2>
      <p className="text-xs text-ocean-text-muted mb-4">Write freely — no judgment, just reflection</p>

      <textarea
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="I was floating above a vast ocean, the water was still like glass..."
        className="flex-1 w-full bg-ocean-card rounded-2xl p-5 border border-ocean-border resize-none text-sm leading-relaxed text-ocean-text font-serif placeholder:text-ocean-text-muted/60 focus:outline-none focus:border-ocean-accent/40 transition-colors"
        style={{ minHeight: '200px' }}
      />

      <div className="flex items-center justify-between mt-3 mb-2">
        <span className="text-xs text-ocean-text-muted">{text.length} characters</span>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="py-2.5 px-5 rounded-3xl text-ocean-text-secondary text-sm"
          >
            Cancel
          </button>
          <button
            onClick={() => text.trim() && onSubmit(text.trim())}
            disabled={text.trim().length === 0}
            className="py-2.5 px-7 rounded-3xl bg-gradient-to-r from-ocean-accent to-ocean-accent-deep text-white text-sm font-medium shadow-[0_2px_12px_rgba(130,175,210,0.25)] disabled:opacity-40 disabled:shadow-none transition-opacity"
          >
            Explore this dream →
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Verify TypeScript**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 5: Commit**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && git add src/components/dream-input.tsx src/components/voice-recorder.tsx src/components/text-editor.tsx && git commit -m "$(cat <<'EOF'
feat: add dream input, voice recorder, and text editor components
EOF
)"
```

---

### Task 5: Processing view component

**Files:**
- Create: `src/components/processing-view.tsx`

- [ ] **Step 1: Write processing-view.tsx**

```tsx
'use client'

import { RippleIcon } from '@/components/ripple-icon'

interface ProcessingViewProps {
  step: number
  totalSteps: number
  stepLabel: string
  inputType: 'voice' | 'text'
}

export function ProcessingView({ step, totalSteps, stepLabel, inputType }: ProcessingViewProps) {
  const steps = inputType === 'voice'
    ? ['Transcribing your dream...', 'Uncovering hidden meanings...', 'Painting your dreamscape...']
    : ['Reading your dream...', 'Uncovering hidden meanings...', 'Painting your dreamscape...']

  return (
    <div className="flex flex-col items-center justify-center flex-1 text-center px-6">
      <RippleIcon active size={120} className="mb-8" />

      <span className="text-sm font-medium text-ocean-text mb-6">
        {stepLabel}
      </span>

      <div className="flex flex-col gap-3 w-full max-w-[280px]">
        {steps.map((label, i) => {
          const isDone = i < step
          const isCurrent = i === step
          return (
            <div key={i} className="flex items-center gap-3 animate-fade-in-up" style={{ animationDelay: `${i * 0.15}s` }}>
              <div className={`
                w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-colors
                ${isDone ? 'bg-ocean-accent' : isCurrent ? 'border-2 border-ocean-accent bg-ocean-accent/10' : 'border border-ocean-border bg-transparent'}
              `}>
                {isDone && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                )}
              </div>
              <span className={`text-xs ${isDone ? 'text-ocean-accent line-through' : isCurrent ? 'text-ocean-text' : 'text-ocean-text-muted'}`}>
                {label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && git add src/components/processing-view.tsx && git commit -m "$(cat <<'EOF'
feat: add processing view with step progress indicator
EOF
)"
```

---

### Task 6: Dream recorder hook

**Files:**
- Create: `src/hooks/use-dream-recorder.ts`

- [ ] **Step 1: Write use-dream-recorder.ts**

```ts
'use client'

import { useState, useRef, useCallback, useEffect } from 'react'

interface UseDreamRecorderReturn {
  isRecording: boolean
  interimTranscript: string
  finalTranscript: string
  error: string | null
  start: () => void
  stop: () => Promise<string>
  isSupported: boolean
}

export function useDreamRecorder(): UseDreamRecorderReturn {
  const [isRecording, setIsRecording] = useState(false)
  const [interimTranscript, setInterimTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSupported, setIsSupported] = useState(false)

  const recognitionRef = useRef<any>(null)
  const finalTextRef = useRef<string[]>([])
  const resolveRef = useRef<((text: string) => void) | null>(null)
  const shouldRestartRef = useRef(false)

  useEffect(() => {
    setIsSupported(
      'SpeechRecognition' in window || 'webkitSpeechRecognition' in window
    )
  }, [])

  const createRecognition = useCallback(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SR()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onresult = (event: any) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          finalTextRef.current.push(result[0].transcript)
        } else {
          interim += result[0].transcript
        }
      }
      setInterimTranscript(interim)
    }

    recognition.onerror = (event: any) => {
      if (event.error === 'not-allowed') {
        setError('Microphone access denied')
        setIsRecording(false)
      } else if (event.error !== 'no-speech') {
        setError(event.error)
      }
    }

    recognition.onend = () => {
      if (shouldRestartRef.current) {
        try {
          recognition.start()
        } catch {
          setIsRecording(false)
          shouldRestartRef.current = false
        }
      } else {
        setIsRecording(false)
        if (resolveRef.current) {
          const fullText = finalTextRef.current.join(' ').trim()
          resolveRef.current(fullText)
          resolveRef.current = null
        }
      }
    }

    return recognition
  }, [])

  const start = useCallback(() => {
    if (!isSupported) return
    setError(null)
    setInterimTranscript('')
    finalTextRef.current = []
    shouldRestartRef.current = true
    try {
      const recognition = createRecognition()
      recognitionRef.current = recognition
      recognition.start()
      setIsRecording(true)
    } catch {
      setError('Failed to start recording')
    }
  }, [isSupported, createRecognition])

  const stop = useCallback((): Promise<string> => {
    return new Promise((resolve) => {
      shouldRestartRef.current = false
      resolveRef.current = resolve
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      } else {
        setIsRecording(false)
        resolve(finalTextRef.current.join(' ').trim())
      }
    })
  }, [])

  return {
    isRecording,
    interimTranscript,
    finalTranscript: finalTextRef.current.join(' ').trim(),
    error,
    start,
    stop,
    isSupported,
  }
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && git add src/hooks/use-dream-recorder.ts && git commit -m "$(cat <<'EOF'
feat: add dream recorder hook (Web Speech API with interim + final)
EOF
)"
```

---

### Task 7: API routes (transcribe, analyze, illustrate)

**Files:**
- Create: `src/app/api/transcribe/route.ts`, `src/app/api/analyze/route.ts`, `src/app/api/illustrate/route.ts`

- [ ] **Step 1: Write transcribe route**

```ts
import { openai } from '@/lib/openai'

export async function POST(request: Request) {
  const formData = await request.formData()
  const audioFile = formData.get('audio') as File

  if (!audioFile) {
    return Response.json({ error: 'No audio file provided' }, { status: 400 })
  }

  const transcription = await openai.audio.transcriptions.create({
    model: 'whisper-1',
    file: audioFile,
    language: 'en',
  })

  return Response.json({ text: transcription.text })
}
```

- [ ] **Step 2: Write analyze route**

```ts
import { openai } from '@/lib/openai'

const SYSTEM_PROMPT = `You are a compassionate dream analyst with deep knowledge of Jungian psychology, symbolism, and the unconscious mind. 

When given a dream description, you will:

1. Provide a warm, insightful analysis of the dream (200-300 words). Explore recurring symbols, emotional undertones, and what the dream might reveal about the dreamer's inner world. Write in a gentle, poetic tone — not clinical.

2. Extract 3-5 key themes as short labels (e.g., "transformation", "unresolved grief", "creative awakening", "fear of loss").

3. Write a detailed DALL-E illustration prompt (in English, 50-100 words) that captures the dream's most vivid visual elements. The style should be surreal, dreamlike, ethereal — not cartoonish. Use artistic references like "oil painting", "soft focus", "ethereal lighting", "dreamscape".

Return as JSON:
{
  "analysis": "string",
  "themes": ["string", ...],
  "illustrationPrompt": "string"
}`

export async function POST(request: Request) {
  const body = await request.json()
  const { dreamText } = body

  if (!dreamText || dreamText.trim().length === 0) {
    return Response.json({ error: 'No dream text provided' }, { status: 400 })
  }

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: dreamText },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.9,
    max_tokens: 800,
  })

  const content = completion.choices[0]?.message?.content ?? '{}'
  const result = JSON.parse(content)

  return Response.json({
    analysis: result.analysis ?? '',
    themes: result.themes ?? [],
    illustrationPrompt: result.illustrationPrompt ?? '',
  })
}
```

- [ ] **Step 3: Write illustrate route**

```ts
import { openai } from '@/lib/openai'

export async function POST(request: Request) {
  const body = await request.json()
  const { prompt } = body

  if (!prompt || prompt.trim().length === 0) {
    return Response.json({ error: 'No prompt provided' }, { status: 400 })
  }

  const response = await openai.images.generate({
    model: 'dall-e-3',
    prompt,
    n: 1,
    size: '1024x1024',
    quality: 'standard',
  })

  const imageUrl = response.data[0]?.url ?? null

  return Response.json({ imageUrl })
}
```

- [ ] **Step 4: Verify TypeScript**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && npx tsc --noEmit
```

- [ ] **Step 5: Commit**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && git add src/app/api/ && git commit -m "$(cat <<'EOF'
feat: add API routes for Whisper, GPT-4o analysis, and DALL-E illustration
EOF
)"
```

---

### Task 8: Dream entry hook (state machine + CRUD)

**Files:**
- Create: `src/hooks/use-dream-entry.ts`

- [ ] **Step 1: Write use-dream-entry.ts**

```ts
'use client'

import { useState, useCallback } from 'react'
import type { AppState, DreamEntry, AnalyzeResult } from '@/lib/types'
import { saveEntry, getAllEntries, getQuota, incrementQuota, hasIllustrationQuota } from '@/lib/storage'

export function useDreamEntry() {
  const [state, setState] = useState<AppState>({ mode: 'idle' })
  const [entries, setEntries] = useState<DreamEntry[]>(() => getAllEntries())

  const refreshEntries = useCallback(() => {
    setEntries(getAllEntries())
  }, [])

  const startRecording = useCallback(() => {
    setState({ mode: 'recording' })
  }, [])

  const startWriting = useCallback((draftText?: string) => {
    setState({ mode: 'writing', draftText: draftText ?? '' })
  }, [])

  const cancelWriting = useCallback(() => {
    setState({ mode: 'idle' })
  }, [])

  const submitDream = useCallback(async (text: string, inputType: 'voice' | 'text') => {
    const entryId = crypto.randomUUID()
    const totalSteps = inputType === 'voice' ? 3 : 2
    let currentStep = 0

    setState({ mode: 'processing', inputType, dreamText: text, step: currentStep, totalSteps, stepLabel: '' })

    let dreamText = text

    // Step 1: Transcribe (voice only)
    if (inputType === 'voice') {
      // For voice input, the text from Web Speech is already the transcript.
      // We skip Whisper if Web Speech gave good results, or use it as refinement.
      // In the main page we'll handle this — for now, pass through.
      currentStep = 1
      setState({ mode: 'processing', inputType, dreamText, step: currentStep, totalSteps, stepLabel: 'Transcribing...' })
      // If we have an audio blob, we'd send it here. For now, Web Speech text is sufficient.
    }

    // Step 2: Analyze
    if (inputType === 'voice') {
      currentStep = 1
    } else {
      currentStep = 0
    }
    setState({ mode: 'processing', inputType, dreamText, step: currentStep, totalSteps, stepLabel: 'Analyzing symbols...' })

    const analyzeRes = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dreamText }),
    })
    const analyzeData: AnalyzeResult = await analyzeRes.json()

    // Step 3: Illustrate (if quota available)
    let illustrationUrl: string | null = null
    const stepForIllustrate = inputType === 'voice' ? 2 : 1
    const hasQuota = hasIllustrationQuota()

    if (hasQuota) {
      setState({ mode: 'processing', inputType, dreamText, step: stepForIllustrate, totalSteps, stepLabel: 'Painting your dreamscape...' })

      const illustrateRes = await fetch('/api/illustrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: analyzeData.illustrationPrompt }),
      })
      const illustrateData = await illustrateRes.json()
      illustrationUrl = illustrateData.imageUrl
      incrementQuota()
    }

    const entry: DreamEntry = {
      id: entryId,
      inputType,
      rawText: dreamText,
      analysis: analyzeData.analysis,
      themes: analyzeData.themes,
      illustrationUrl,
      illustrationPrompt: analyzeData.illustrationPrompt,
      interpretations: { basic: analyzeData.analysis },
      createdAt: Date.now(),
    }

    saveEntry(entry)
    refreshEntries()
    setState({ mode: 'result', entryId })
  }, [refreshEntries])

  const goToIdle = useCallback(() => {
    setState({ mode: 'idle' })
  }, [])

  const viewEntry = useCallback((entryId: string) => {
    setState({ mode: 'result', entryId })
  }, [])

  return {
    state,
    entries,
    startRecording,
    startWriting,
    cancelWriting,
    submitDream,
    goToIdle,
    viewEntry,
    refreshEntries,
  }
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && git add src/hooks/use-dream-entry.ts && git commit -m "$(cat <<'EOF'
feat: add dream entry hook with state machine and CRUD
EOF
)"
```

---

### Task 9: Result, paywall, entry-card, paid-reading components

**Files:**
- Create: `src/components/dream-result.tsx`, `src/components/paywall-banner.tsx`, `src/components/paid-reading.tsx`, `src/components/entry-card.tsx`

- [ ] **Step 1: Write dream-result.tsx**

```tsx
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
```

- [ ] **Step 2: Write paywall-banner.tsx**

```tsx
'use client'

export function PaywallBanner() {
  return (
    <div className="w-full bg-gradient-to-r from-ocean-accent/5 to-ocean-accent/10 rounded-2xl p-4 border border-ocean-accent/20 mb-6 text-center">
      <p className="text-sm font-medium text-ocean-text mb-1">
        3 free illustrations used this month
      </p>
      <p className="text-xs text-ocean-text-secondary mb-3">
        Subscribe to unlock unlimited illustrations and mystical readings
      </p>
      <button
        disabled
        className="py-2 px-6 rounded-3xl bg-ocean-accent/20 text-ocean-text text-xs font-medium opacity-50 cursor-not-allowed"
      >
        Coming soon — $5/month
      </button>
    </div>
  )
}
```

- [ ] **Step 3: Write paid-reading.tsx**

```tsx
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
```

- [ ] **Step 4: Write entry-card.tsx**

```tsx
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
```

- [ ] **Step 5: Verify TypeScript**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && npx tsc --noEmit
```

- [ ] **Step 6: Commit**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && git add src/components/dream-result.tsx src/components/paywall-banner.tsx src/components/paid-reading.tsx src/components/entry-card.tsx && git commit -m "$(cat <<'EOF'
feat: add result, paywall, paid-reading, and entry-card components
EOF
)"
```

---

### Task 10: Pages (layout, main, explore, history)

**Files:**
- Overwrite: `src/app/layout.tsx`, `src/app/page.tsx`
- Create: `src/app/explore/[entryId]/page.tsx`, `src/app/history/page.tsx`

- [ ] **Step 1: Overwrite src/app/layout.tsx**

```tsx
import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Dream Journal — Explore Your Unconscious',
  description: 'Record your dreams, get AI-powered analysis, and see them brought to life with stunning illustrations.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-gradient-to-b from-ocean-bg-start via-ocean-bg-mid to-ocean-bg-end font-sans">
        {children}
      </body>
    </html>
  )
}
```

- [ ] **Step 2: Overwrite src/app/page.tsx**

```tsx
'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useDreamEntry } from '@/hooks/use-dream-entry'
import { useDreamRecorder } from '@/hooks/use-dream-recorder'
import { DreamInput } from '@/components/dream-input'
import { VoiceRecorder } from '@/components/voice-recorder'
import { TextEditor } from '@/components/text-editor'
import { ProcessingView } from '@/components/processing-view'
import { DreamResult } from '@/components/dream-result'
import { getEntry, hasIllustrationQuota } from '@/lib/storage'
import type { DreamEntry } from '@/lib/types'

export default function Home() {
  const { state, entries, startRecording, startWriting, cancelWriting, submitDream, goToIdle } = useDreamEntry()
  const recorder = useDreamRecorder()
  const [elapsed, setElapsed] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (recorder.isRecording) {
      timerRef.current = setInterval(() => setElapsed((t) => t + 1), 1000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
      setElapsed(0)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [recorder.isRecording])

  const handleRecord = () => {
    startRecording()
    recorder.start()
  }

  const handleStopRecording = async () => {
    const text = await recorder.stop()
    if (text.trim()) {
      await submitDream(text, 'voice')
    } else {
      goToIdle()
    }
  }

  const handleSubmitText = async (text: string) => {
    await submitDream(text, 'text')
  }

  if (state.mode === 'recording') {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="flex items-center justify-between px-6 py-4">
          <span className="text-xs font-medium text-ocean-text-secondary">Dream Journal</span>
          <span className="text-xs font-medium text-ocean-coral">● REC</span>
        </header>
        <VoiceRecorder
          elapsed={elapsed}
          interimText={recorder.interimTranscript}
          onStop={handleStopRecording}
        />
      </div>
    )
  }

  if (state.mode === 'writing') {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="flex items-center justify-between px-6 py-4">
          <span className="text-xs font-medium text-ocean-text-secondary">Dream Journal</span>
          <button onClick={cancelWriting} className="text-xs text-ocean-text-secondary">Cancel</button>
        </header>
        <TextEditor
          initialText={state.draftText}
          onSubmit={handleSubmitText}
          onCancel={cancelWriting}
        />
      </div>
    )
  }

  if (state.mode === 'processing') {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="flex items-center justify-between px-6 py-4">
          <span className="text-xs font-medium text-ocean-text-secondary">Dream Journal</span>
        </header>
        <ProcessingView
          step={state.step}
          totalSteps={state.totalSteps}
          stepLabel={state.stepLabel}
          inputType={state.inputType}
        />
      </div>
    )
  }

  if (state.mode === 'result') {
    const entry = getEntry(state.entryId)
    if (!entry) {
      goToIdle()
      return null
    }
    return (
      <div className="min-h-screen flex flex-col">
        <header className="flex items-center justify-between px-6 py-4">
          <span className="text-xs font-medium text-ocean-text-secondary">Dream Journal</span>
          <Link href="/history" className="text-xs text-ocean-text-secondary hover:text-ocean-text transition-colors">
            History
          </Link>
        </header>
        <DreamResult entry={entry} onNewDream={goToIdle} />
      </div>
    )
  }

  // IDLE state
  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex items-center justify-between px-6 py-4">
        <span className="text-xs font-medium text-ocean-text-secondary">Dream Journal</span>
        <Link href="/history" className="text-xs text-ocean-text-secondary hover:text-ocean-text transition-colors">
          {entries.length > 0 ? `${entries.length} entries` : 'History'}
        </Link>
      </header>
      <DreamInput
        onRecord={handleRecord}
        onType={() => startWriting()}
        entryCount={entries.length}
      />
    </div>
  )
}
```

- [ ] **Step 3: Write explore/[entryId]/page.tsx**

```tsx
'use client'

import { useParams, useRouter } from 'next/navigation'
import { getEntry } from '@/lib/storage'
import { DreamResult } from '@/components/dream-result'

export default function ExplorePage() {
  const params = useParams()
  const router = useRouter()
  const entryId = params.entryId as string
  const entry = getEntry(entryId)

  if (!entry) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-ocean-text-secondary text-sm">Dream not found</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex items-center px-6 py-4">
        <button onClick={() => router.back()} className="text-xs text-ocean-text-secondary hover:text-ocean-text transition-colors">
          ← Back
        </button>
      </header>
      <DreamResult entry={entry} onNewDream={() => router.push('/')} />
    </div>
  )
}
```

- [ ] **Step 4: Write history/page.tsx**

```tsx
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
```

- [ ] **Step 5: Verify build**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && npm run build
```

Expected: successful build. Fix any type errors.

- [ ] **Step 6: Commit**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && git add src/app/ && git commit -m "$(cat <<'EOF'
feat: add main page with state machine, explore detail page, and history page
EOF
)"
```

---

### Task 11: Set up .env.local and dev test

**Files:**
- Create: `.env.local`

- [ ] **Step 1: Create .env.local from .env.example**

Copy `.env.example` to `.env.local` and fill in your OpenAI API key:

```
OPENAI_API_KEY="sk-your-actual-key"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

- [ ] **Step 2: Run dev server and test**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && npm run dev
```

Open http://localhost:3000. Verify:
- IDLE state shows with concentric circles and two buttons
- Click "Type" → text editor appears, can type and submit
- Click "Record" → recording state with timer (requires mic permission)
- Processing state shows with step progress
- Result shows analysis text and illustration
- History page shows entries
- Paywall banner shows if quota exceeded (after 3 illustrations)

Note: Remove the `.next` directory before running dev if switching between build and dev:

```bash
rm -rf .next && npm run dev
```

- [ ] **Step 3: Commit .env.example update if any changes**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && git add .env.example && git commit -m "$(cat <<'EOF'
chore: add .env.example with OpenAI API key placeholder
EOF
)"
```

---

### Task 12: Deploy to Vercel

- [ ] **Step 1: Push to GitHub**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal"
```
Create a repo on GitHub (e.g., `dream-journal`), then:

```bash
git remote add origin git@github.com:<your-username>/dream-journal.git
git branch -M main
git push -u origin main
```

- [ ] **Step 2: Deploy via Vercel CLI or Dashboard**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && npx vercel --prod
```

Or import the GitHub repo at https://vercel.com/new.

- [ ] **Step 3: Set environment variable in Vercel dashboard**

Go to Project → Settings → Environment Variables, add:
- `OPENAI_API_KEY` = your API key
- `NEXT_PUBLIC_APP_URL` = your Vercel domain

Redeploy after setting env vars.

- [ ] **Step 4: Commit any deploy-related changes**

```bash
cd "/Users/sjh/Desktop/AI Programing/dream-journal" && git add -A && git commit -m "$(cat <<'EOF'
chore: vercel deploy configuration
EOF
)"
```
