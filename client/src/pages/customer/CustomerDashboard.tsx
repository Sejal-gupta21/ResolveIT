import { Link } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Clock3, Plus, TicketCheck } from 'lucide-react'

import { Button } from '../../components/common/Button'
import { Loader } from '../../components/common/Loader'
import { EmptyState } from '../../components/common/EmptyState'
import { TicketTable } from '../../components/tickets/TicketTable'
import { useGetTicketsQuery } from '../../features/tickets/ticketApi'
import { useGetCustomerAnalyticsQuery } from '../../features/admin/adminApi'

export function CustomerDashboard() {
  const { data, isLoading, isError } = useGetTicketsQuery({ page: 1, limit: 5 })
  const tickets = data?.data.tickets ?? []
  const analyticsQuery = useGetCustomerAnalyticsQuery()
  const analytics = analyticsQuery.data?.data.analytics

  const stats = [
    { label: 'Total tickets', value: analytics?.total ?? 0, icon: TicketCheck, tone: 'text-indigo-600 bg-indigo-50' },
    { label: 'Open tickets', value: analytics?.open ?? 0, icon: AlertCircle, tone: 'text-amber-600 bg-amber-50' },
    { label: 'In progress', value: analytics?.inProgress ?? 0, icon: Clock3, tone: 'text-blue-600 bg-blue-50' },
    { label: 'Resolved', value: analytics?.resolved ?? 0, icon: CheckCircle2, tone: 'text-green-600 bg-green-50' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Customer dashboard</p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-900">Welcome back</h2>
        </div>
        <Link to="/tickets/new">
          <Button><Plus size={16} />Create ticket</Button>
        </Link>
      </div>

      {(isLoading || analyticsQuery.isLoading) && <Loader label="Loading dashboard..." />}
      {(isError || analyticsQuery.isError) && <EmptyState title="Unable to load dashboard" description="Ticket data could not be retrieved." />}

      {!isLoading && !isError && !analyticsQuery.isLoading && !analyticsQuery.isError && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <section key={stat.label} className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                    <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${stat.tone}`}>
                      <Icon size={18} />
                    </div>
                  </div>
                  <p className="mt-4 text-3xl font-semibold text-slate-900">{stat.value}</p>
                </section>
              )
            })}
          </div>
          <section className="space-y-4">
            <h3 className="font-semibold text-slate-900">Recent tickets</h3>
            {tickets.length > 0 ? (
              <TicketTable tickets={tickets.slice(0, 5)} />
            ) : (
              <EmptyState
                title="No support tickets yet"
                description="Create your first ticket to start receiving help."
                action={<Link to="/tickets/new"><Button>Create ticket</Button></Link>}
              />
            )}
          </section>
        </>
      )}
    </div>
  )
}
