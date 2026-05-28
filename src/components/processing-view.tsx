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
