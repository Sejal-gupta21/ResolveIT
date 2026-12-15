import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router-dom'

import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { useRegisterMutation } from '../../features/auth/authApi'
import { registerSchema, type RegisterValues } from '../../features/auth/authSchemas'
import { setSession } from '../../features/auth/authSlice'
import { useAppDispatch, useAppSelector } from '../../hooks/hooks'

export function RegisterPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { user } = useAppSelector((state) => state.auth)
  const [registerUser, { isLoading }] = useRegisterMutation()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  })

  if (user) return <Navigate to="/dashboard" replace />

  const onSubmit = async (values: RegisterValues) => {
    try {
      const { confirmPassword: _confirmPassword, ...request } = values
      const response = await registerUser(request).unwrap()
      dispatch(setSession(response.data.user))
      navigate('/dashboard', { replace: true })
    } catch (error) {
      const message =
        typeof error === 'object' && error && 'data' in error
          ? String((error as { data?: { message?: string } }).data?.message ?? 'Registration failed')
          : 'Registration failed'
      setError('root', { message })
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F8FC] px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">R</div>
          <h1 className="text-2xl font-semibold text-slate-900">Create your account</h1>
          <p className="mt-1 text-sm text-slate-500">Start submitting and tracking support tickets</p>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input id="name" label="Full name" placeholder="Alex Morgan" error={errors.name?.message} {...register('name')} />
          <Input id="email" type="email" label="Email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
          <Input id="password" type="password" label="Password" placeholder="At least 8 characters" error={errors.password?.message} {...register('password')} />
          <Input id="confirmPassword" type="password" label="Confirm password" placeholder="Repeat your password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
          {errors.root?.message && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{errors.root.message}</p>
          )}
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Creating account...' : 'Create account'}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">Sign in</Link>
        </p>
      </section>
    </main>
  )
}
