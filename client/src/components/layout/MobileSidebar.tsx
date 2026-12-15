import { X } from 'lucide-react'

import { Sidebar } from './Sidebar'
import type { UserRole } from '../../types'

interface MobileSidebarProps {
  open: boolean
  onClose: () => void
  role?: UserRole
  onLogout?: () => void
}

export function MobileSidebar({ open, onClose, role, onLogout }: MobileSidebarProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/40"
        aria-label="Close navigation"
        onClick={onClose}
      />
      <div className="relative h-full w-72">
        <Sidebar collapsed={false} mobile role={role} onLogout={onLogout} onNavigate={onClose} />
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 rounded-lg p-2 text-slate-300 hover:bg-white/10"
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  )
}
