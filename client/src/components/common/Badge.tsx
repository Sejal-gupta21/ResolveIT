import type { ReactNode } from 'react'

interface BadgeProps {
  children: ReactNode
  tone?: 'slate' | 'blue' | 'green' | 'amber' | 'red'
}

export function Badge({ children, tone = 'slate' }: BadgeProps) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700',
    blue: 'bg-indigo-50 text-indigo-700',
    green: 'bg-green-50 text-green-700',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-red-50 text-red-700',
  }

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  )
}
