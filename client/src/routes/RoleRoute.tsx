import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'

import type { UserRole } from '../types'

interface RoleRouteProps {
  isAuthenticated: boolean
  userRole: UserRole | null
  allowedRoles: UserRole[]
  children: ReactNode
}

export function RoleRoute({
  isAuthenticated,
  userRole,
  allowedRoles,
  children,
}: RoleRouteProps) {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!userRole || !allowedRoles.includes(userRole)) {
    return <Navigate to="/unauthorized" replace />
  }

  return children
}
