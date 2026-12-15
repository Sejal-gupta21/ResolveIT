import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'

import { MobileSidebar } from './MobileSidebar'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { useAppDispatch, useAppSelector } from '../../hooks/hooks'
import { useLogoutMutation } from '../../features/auth/authApi'
import { clearSession } from '../../features/auth/authSlice'

const titles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/tickets': 'Tickets',
  '/users': 'Users',
  '/analytics': 'Analytics',
  '/notifications': 'Notifications',
  '/profile': 'Profile',
  '/settings': 'Settings',
}

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { user } = useAppSelector((state) => state.auth)
  const [logout] = useLogoutMutation()

  const handleLogout = async () => {
    dispatch(clearSession())
    navigate('/login', { replace: true })
    void logout().unwrap().catch(() => undefined)
  }

  return (
    <div className="min-h-screen bg-[#F7F8FC]">
      <Sidebar
        collapsed={collapsed}
        role={user?.role}
        onLogout={handleLogout}
        onToggle={() => setCollapsed((value) => !value)}
      />
      <MobileSidebar
        open={mobileOpen}
        role={user?.role}
        onLogout={handleLogout}
        onClose={() => setMobileOpen(false)}
      />
      <div className={`${collapsed ? 'md:pl-20' : 'md:pl-64'} transition-[padding] duration-200`}>
        <Topbar
          title={titles[location.pathname] ?? 'ResolveIT'}
          onOpenMobile={() => setMobileOpen(true)}
          userName={user?.name}
          role={user?.role}
        />
        <main className="p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
