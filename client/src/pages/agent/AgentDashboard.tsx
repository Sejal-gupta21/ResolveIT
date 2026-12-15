import { AlertTriangle, Clock3, TicketCheck, UserCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

import { EmptyState } from '../../components/common/EmptyState'
import { Loader } from '../../components/common/Loader'
import { TicketTable } from '../../components/tickets/TicketTable'
import { useGetTicketsQuery } from '../../features/tickets/ticketApi'
import { useGetAgentAnalyticsQuery } from '../../features/admin/adminApi'

export function AgentDashboard() {
  const { data, isLoading, isError } = useGetTicketsQuery({
    page: 1,
    limit: 5,
  })
  const tickets = data?.data.tickets ?? []
  const analyticsQuery = useGetAgentAnalyticsQuery({})
  const analytics = analyticsQuery.data?.data.analytics
  const statusCount = (status: string) =>
    analytics?.statusCounts.find((item) => item._id === status)?.count ?? 0
  const priorityCount = (priority: string) =>
    analytics?.priorityCounts.find((item) => item._id === priority)?.count ?? 0

  const stats = [
    {
      label: 'Assigned tickets',
      value: analytics?.assigned ?? 0,
      icon: TicketCheck,
      tone: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Open tickets',
      value: analytics?.open ?? 0,
      icon: Clock3,
      tone: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'High priority',
      value: analytics?.highPriority ?? 0,
      icon: AlertTriangle,
      tone: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Resolved',
      value: analytics?.resolved ?? 0,
      icon: UserCheck,
      tone: 'text-green-600 bg-green-50',
    },
    {
      label: 'Awaiting customer',
      value: statusCount('WAITING_FOR_CUSTOMER'),
      icon: Clock3,
      tone: 'text-amber-600 bg-amber-50',
    },
  ]

  const priorityDistribution = [
    { name: 'Low', value: priorityCount('LOW'), color: '#94A3B8' },
    { name: 'Medium', value: priorityCount('MEDIUM'), color: '#4F46E5' },
    { name: 'High', value: priorityCount('HIGH'), color: '#F59E0B' },
    { name: 'Urgent', value: priorityCount('URGENT'), color: '#EF4444' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">Agent dashboard</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-900">Assigned work</h2>
      </div>

      {(isLoading || analyticsQuery.isLoading) && <Loader label="Loading assigned tickets..." />}
      {(isError || analyticsQuery.isError) && (
        <EmptyState
          title="Unable to load dashboard"
          description="Assigned ticket data could not be retrieved."
        />
      )}

      {!isLoading && !isError && !analyticsQuery.isLoading && !analyticsQuery.isError && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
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

          <section className="grid gap-6 lg:grid-cols-[320px_1fr]">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-semibold text-slate-900">Priority distribution</h3>
              <div className="mt-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={priorityDistribution}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {priorityDistribution.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-semibold text-slate-900">Workload summary</h3>
              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                {[
                  ['Open', statusCount('OPEN')],
                  ['In progress', statusCount('IN_PROGRESS')],
                  ['Waiting', statusCount('WAITING_FOR_CUSTOMER')],
                  ['Closed', statusCount('CLOSED')],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg bg-slate-50 px-4 py-3">
                    <dt className="text-sm text-slate-500">{label}</dt>
                    <dd className="mt-1 text-xl font-semibold text-slate-900">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">Recent assigned tickets</h3>
              <Link to="/tickets" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
                View all
              </Link>
            </div>
            {tickets.length > 0 ? (
              <TicketTable tickets={tickets.slice(0, 5)} />
            ) : (
              <EmptyState
                title="No assigned tickets"
                description="Tickets assigned to you will appear here."
              />
            )}
          </section>
        </>
      )}
    </div>
  )
}
