import { useAppSelector } from '../../hooks/hooks'
import { Badge } from '../../components/common/Badge'

export function ProfilePage() {
  const { user } = useAppSelector((state) => state.auth)

  if (!user) return null

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-sm text-slate-500">Account</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-900">Profile</h2>
      </div>
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-lg font-semibold text-indigo-700">
            {user.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">{user.name}</h3>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
        </div>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-4">
            <dt className="text-xs uppercase tracking-wide text-slate-400">Role</dt>
            <dd className="mt-2"><Badge tone="blue">{user.role}</Badge></dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <dt className="text-xs uppercase tracking-wide text-slate-400">Status</dt>
            <dd className="mt-2"><Badge tone={user.isActive ? 'green' : 'red'}>{user.isActive ? 'Active' : 'Inactive'}</Badge></dd>
          </div>
        </dl>
      </section>
    </div>
  )
}
