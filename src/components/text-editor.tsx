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
