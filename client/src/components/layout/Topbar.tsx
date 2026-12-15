import { Bell, Menu, Search } from 'lucide-react'
import { Link } from 'react-router-dom'

import { useGetNotificationsQuery } from '../../features/notifications/notificationApi'

interface TopbarProps {
  title: string
  onOpenMobile: () => void
  userName?: string
  role?: string
}

export function Topbar({ title, onOpenMobile, userName, role }: TopbarProps) {
  const { data } = useGetNotificationsQuery()
  const unreadCount = data?.data.unreadCount ?? 0

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center border-b border-slate-200 bg-white px-4 md:px-6">
      <button
        type="button"
        onClick={onOpenMobile}
        className="mr-3 rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        aria-label="Open navigation"
      >
        <Menu size={20} />
      </button>

      <div>
        <p className="text-xs text-slate-400">ResolveIT</p>
        <h1 className="text-base font-semibold text-slate-900">{title}</h1>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <label className="hidden h-10 w-64 items-center gap-2 rounded-lg border border-slate-200 px-3 lg:flex">
          <Search size={16} className="text-slate-400" />
          <input
            className="w-full border-0 bg-transparent text-sm outline-none"
            placeholder="Search tickets..."
            aria-label="Search tickets"
          />
        </label>
        <Link to="/notifications" className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Notifications">
          <Bell size={19} />
          {unreadCount > 0 && (
            <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-white bg-indigo-600 px-1 text-[10px] font-bold text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </Link>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700">
          {userName ? userName.slice(0, 2).toUpperCase() : 'RI'}
        </div>
        {userName && (
          <div className="hidden leading-tight sm:block">
            <p className="text-sm font-semibold text-slate-800">{userName}</p>
            {role && <p className="text-xs text-slate-500">{role}</p>}
          </div>
        )}
      </div>
    </header>
  )
}
