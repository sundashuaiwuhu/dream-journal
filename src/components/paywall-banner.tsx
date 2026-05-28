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
