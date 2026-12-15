import { EmptyState } from '../../components/common/EmptyState'

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">Welcome to ResolveIT</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-900">Dashboard</h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white" />
        ))}
      </div>
      <EmptyState
        title="Dashboard ready"
        description="Dashboard data will be connected in the role-specific experience phases."
      />
    </div>
  )
}
