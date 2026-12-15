import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router-dom'

import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { useLoginMutation } from '../../features/auth/authApi'
import { setSession } from '../../features/auth/authSlice'
import { useAppDispatch, useAppSelector } from '../../hooks/hooks'
import { loginSchema, type LoginValues } from '../../features/auth/authSchemas'

export function LoginPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { user } = useAppSelector((state) => state.auth)
  const [login, { isLoading }] = useLoginMutation()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  })

  if (user) return <Navigate to="/dashboard" replace />

  const onSubmit = async (values: LoginValues) => {
    try {
      const response = await login(values).unwrap()
      dispatch(setSession(response.data.user))
      navigate('/dashboard', { replace: true })
    } catch (error) {
      const message =
        typeof error === 'object' && error && 'data' in error
          ? String((error as { data?: { message?: string } }).data?.message ?? 'Login failed')
          : 'Login failed'
      setError('root', { message })
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F8FC] px-4">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">R</div>
          <h1 className="text-2xl font-semibold text-slate-900">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-500">Sign in to your ResolveIT account</p>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input
            id="email"
            type="email"
            label="Email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            id="password"
            type="password"
            label="Password"
            placeholder="Enter your password"
            error={errors.password?.message}
            {...register('password')}
          />
          {errors.root?.message && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{errors.root.message}</p>
          )}
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">
          New to ResolveIT?{' '}
          <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-700">
            Create an account
          </Link>
        </p>
      </section>
    </main>
  )
}
