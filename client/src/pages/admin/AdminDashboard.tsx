import {
  AlertCircle,
  Clock3,
  TicketCheck,
  UserRound,
  Users,
  CheckCircle2,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { Loader } from '../../components/common/Loader'
import { EmptyState } from '../../components/common/EmptyState'
import { TicketTable } from '../../components/tickets/TicketTable'
import { useGetAdminAnalyticsQuery } from '../../features/admin/adminApi'
import { useGetTicketsQuery } from '../../features/tickets/ticketApi'

const chartColors = ['#4F46E5', '#64748B', '#F59E0B', '#EF4444', '#16A34A']

export function AdminDashboard() {
  const analyticsQuery = useGetAdminAnalyticsQuery({})
  const ticketsQuery = useGetTicketsQuery({ page: 1, limit: 5 })

  if (analyticsQuery.isLoading) return <Loader label="Loading analytics..." />
  if (analyticsQuery.isError || !analyticsQuery.data) {
    return (
      <EmptyState
        title="Unable to load admin dashboard"
        description="Analytics data could not be retrieved."
      />
    )
  }

  const analytics = analyticsQuery.data.data.analytics
  const totals = analytics.totals
  const cards = [
    { label: 'Total tickets', value: totals.totalTickets, icon: TicketCheck, tone: 'text-indigo-600 bg-indigo-50' },
    { label: 'Open tickets', value: totals.openTickets, icon: AlertCircle, tone: 'text-amber-600 bg-amber-50' },
    { label: 'In progress', value: totals.inProgressTickets, icon: Clock3, tone: 'text-blue-600 bg-blue-50' },
    { label: 'Resolved', value: totals.resolvedTickets, icon: CheckCircle2, tone: 'text-green-600 bg-green-50' },
    { label: 'Customers', value: totals.totalCustomers, icon: UserRound, tone: 'text-slate-600 bg-slate-100' },
    { label: 'Agents', value: totals.totalAgents, icon: Users, tone: 'text-indigo-600 bg-indigo-50' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">Administrator dashboard</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-900">Support operations</h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <section key={card.label} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">{card.label}</p>
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.tone}`}>
                  <Icon size={18} />
                </div>
              </div>
              <p className="mt-4 text-3xl font-semibold text-slate-900">{card.value}</p>
            </section>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="font-semibold text-slate-900">Monthly ticket trends</h3>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.ticketDistribution.monthlyTrends}>
                <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" />
                <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#4F46E5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="font-semibold text-slate-900">Tickets by priority</h3>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.ticketDistribution.byPriority}
                  dataKey="count"
                  nameKey="_id"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {analytics.ticketDistribution.byPriority.map((item, index) => (
                    <Cell key={item._id} fill={chartColors[index % chartColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-900">Recent tickets</h3>
          {ticketsQuery.isLoading && <Loader label="Loading tickets..." />}
          {ticketsQuery.data?.data.tickets && (
            <TicketTable tickets={ticketsQuery.data.data.tickets} />
          )}
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="font-semibold text-slate-900">Agent workload</h3>
          <div className="mt-4 space-y-3">
            {analytics.agentWorkload.length === 0 && (
              <p className="text-sm text-slate-500">No assigned work yet.</p>
            )}
            {analytics.agentWorkload.map((agent) => (
              <div key={agent.agentId} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-3">
                <span className="text-sm font-medium text-slate-700">{agent.name}</span>
                <span className="text-sm font-semibold text-indigo-600">{agent.count}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
