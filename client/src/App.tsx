import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'

import { AppLayout } from './components/layout/AppLayout'
import { NotFoundPage } from './pages/shared/NotFoundPage'
import { UnauthorizedPage } from './pages/shared/UnauthorizedPage'
const LoginPage = lazy(() =>
  import('./pages/auth/LoginPage').then((module) => ({ default: module.LoginPage })),
)
const RegisterPage = lazy(() =>
  import('./pages/auth/RegisterPage').then((module) => ({ default: module.RegisterPage })),
)
import { ProtectedRoute } from './routes/ProtectedRoute'
import { useGetMeQuery } from './features/auth/authApi'
import { useAppDispatch, useAppSelector } from './hooks/hooks'
import { clearSession, setSession } from './features/auth/authSlice'
import { Loader } from './components/common/Loader'
const CustomerDashboard = lazy(() =>
  import('./pages/customer/CustomerDashboard').then((module) => ({ default: module.CustomerDashboard })),
)
const MyTicketsPage = lazy(() =>
  import('./pages/customer/MyTicketsPage').then((module) => ({ default: module.MyTicketsPage })),
)
const CreateTicketPage = lazy(() =>
  import('./pages/customer/CreateTicketPage').then((module) => ({ default: module.CreateTicketPage })),
)
const TicketDetailsPage = lazy(() =>
  import('./pages/shared/TicketDetailsPage').then((module) => ({ default: module.TicketDetailsPage })),
)
const AgentDashboard = lazy(() =>
  import('./pages/agent/AgentDashboard').then((module) => ({ default: module.AgentDashboard })),
)
const AssignedTicketsPage = lazy(() =>
  import('./pages/agent/AssignedTicketsPage').then((module) => ({ default: module.AssignedTicketsPage })),
)
import { RoleRoute } from './routes/RoleRoute'
const AdminDashboard = lazy(() =>
  import('./pages/admin/AdminDashboard').then((module) => ({ default: module.AdminDashboard })),
)
const UsersPage = lazy(() =>
  import('./pages/admin/UsersPage').then((module) => ({ default: module.UsersPage })),
)
const CategoriesPage = lazy(() =>
  import('./pages/admin/CategoriesPage').then((module) => ({ default: module.CategoriesPage })),
)
const AnalyticsPage = lazy(() =>
  import('./pages/shared/AnalyticsPage').then((module) => ({ default: module.AnalyticsPage })),
)
const NotificationsPage = lazy(() =>
  import('./pages/shared/NotificationsPage').then((module) => ({ default: module.NotificationsPage })),
)
const ProfilePage = lazy(() =>
  import('./pages/shared/ProfilePage').then((module) => ({ default: module.ProfilePage })),
)
const SettingsPage = lazy(() =>
  import('./pages/shared/SettingsPage').then((module) => ({ default: module.SettingsPage })),
)

function App() {
  const dispatch = useAppDispatch()
  const { user, sessionChecked } = useAppSelector((state) => state.auth)
  const session = useGetMeQuery()

  useEffect(() => {
    if (session.data?.data.user) {
      dispatch(setSession(session.data.data.user))
    } else if (session.isError) {
      dispatch(clearSession())
    }
  }, [dispatch, session.data, session.isError])

  if (!sessionChecked && session.isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F8FC]">
        <Loader label="Restoring your session..." />
      </main>
    )
  }

  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F7F8FC]">
          <Loader label="Loading page..." />
        </main>
      }
    >
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        element={
          <ProtectedRoute isAuthenticated={Boolean(user)}>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route
          path="/dashboard"
          element={
            user?.role === 'CUSTOMER'
              ? <CustomerDashboard />
              : user?.role === 'AGENT'
                ? <AgentDashboard />
                : <AdminDashboard />
          }
        />
        <Route
          path="/tickets"
          element={
            user?.role === 'AGENT'
              ? <AssignedTicketsPage />
              : <MyTicketsPage />
          }
        />
        <Route
          path="/tickets/new"
          element={
            <RoleRoute
              isAuthenticated={Boolean(user)}
              userRole={user?.role ?? null}
              allowedRoles={['CUSTOMER']}
            >
              <CreateTicketPage />
            </RoleRoute>
          }
        />
        <Route path="/tickets/:id" element={<TicketDetailsPage />} />
        <Route
          path="/users"
          element={
            <RoleRoute
              isAuthenticated={Boolean(user)}
              userRole={user?.role ?? null}
              allowedRoles={['ADMIN']}
            >
              <UsersPage />
            </RoleRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <RoleRoute
              isAuthenticated={Boolean(user)}
              userRole={user?.role ?? null}
              allowedRoles={['AGENT', 'ADMIN']}
            >
              <AnalyticsPage />
            </RoleRoute>
          }
        />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route
          path="/categories"
          element={
            <RoleRoute
              isAuthenticated={Boolean(user)}
              userRole={user?.role ?? null}
              allowedRoles={['ADMIN']}
            >
              <CategoriesPage />
            </RoleRoute>
          }
        />
      </Route>
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    </Suspense>
  )
}

export default App
