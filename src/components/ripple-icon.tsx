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
