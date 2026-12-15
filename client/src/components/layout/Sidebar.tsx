import {
  BarChart3,
  Bell,
  ChevronLeft,
  LayoutDashboard,
  Settings,
  TicketCheck,
  UserRound,
  Users,
  Tags,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { LogOut } from 'lucide-react'

import type { UserRole } from '../../types'

interface SidebarProps {
  collapsed: boolean
  mobile?: boolean
  onToggle?: () => void
  onNavigate?: () => void
  role?: UserRole
  onLogout?: () => void
}

const navigation = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Tickets', to: '/tickets', icon: TicketCheck },
  { label: 'Users', to: '/users', icon: Users },
  { label: 'Categories', to: '/categories', icon: Tags },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 },
  { label: 'Notifications', to: '/notifications', icon: Bell },
  { label: 'Profile', to: '/profile', icon: UserRound },
  { label: 'Settings', to: '/settings', icon: Settings },
]

export function Sidebar({
  collapsed,
  mobile = false,
  onToggle,
  onNavigate,
  role,
  onLogout,
}: SidebarProps) {
  const visibleNavigation = navigation.filter((item) => {
    if (item.label === 'Users') return role === 'ADMIN'
    if (item.label === 'Categories') return role === 'ADMIN'
    if (item.label === 'Analytics') return role === 'ADMIN' || role === 'AGENT'
    return true
  })
  const resolvedNavigation = visibleNavigation.map((item) =>
    item.label === 'Tickets' && role === 'AGENT'
      ? { ...item, label: 'My Assigned Tickets' }
      : item,
  )

  return (
    <aside
      className={`${mobile ? 'relative h-full w-72' : 'fixed inset-y-0 left-0 z-40 hidden md:flex'} ${collapsed && !mobile ? 'md:w-20' : 'md:w-64'} flex-col bg-[#172033] text-slate-300 transition-[width] duration-200`}
    >
      <div className="flex h-16 items-center border-b border-white/10 px-5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
          R
        </div>
        {(!collapsed || mobile) && (
          <span className="ml-3 text-base font-semibold text-white">ResolveIT</span>
        )}
        {!mobile && onToggle && (
          <button
            type="button"
            onClick={onToggle}
            className="ml-auto hidden rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white md:block"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <ChevronLeft size={17} className={collapsed ? 'rotate-180' : ''} />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5">
        {resolvedNavigation.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:bg-white/10 hover:text-white'
                } ${collapsed && !mobile ? 'md:justify-center md:px-0' : ''}`
              }
            >
              <Icon size={18} />
              {(!collapsed || mobile) && <span>{item.label}</span>}
            </NavLink>
          )
        })}
      </nav>

      {(!collapsed || mobile) && (
        <div className="border-t border-white/10 p-4">
          <button
            type="button"
            onClick={onLogout}
            className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </aside>
  )
}
