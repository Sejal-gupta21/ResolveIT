import { useMemo, useState } from 'react'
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
import { AlertCircle, Clock3, TicketCheck, UserRound } from 'lucide-react'

import { EmptyState } from '../../components/common/EmptyState'
import { Loader } from '../../components/common/Loader'
import { Input } from '../../components/common/Input'
import {
  useGetAdminAnalyticsQuery,
  useGetAgentAnalyticsQuery,
} from '../../features/admin/adminApi'
import { useAppSelector } from '../../hooks/hooks'

const colors = ['#4F46E5', '#64748B', '#F59E0B', '#EF4444', '#16A34A']

export function AnalyticsPage() {
  const { user } = useAppSelector((state) => state.auth)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const range = useMemo(() => {
    const result: { startDate?: string; endDate?: string } = {}
    if (startDate) result.startDate = new Date(`${startDate}T00:00:00.000Z`).toISOString()
    if (endDate) result.endDate = new Date(`${endDate}T23:59:59.999Z`).toISOString()
    return result
  }, [startDate, endDate])

  const adminQuery = useGetAdminAnalyticsQuery(range, {
    skip: user?.role !== 'ADMIN',
  })
  const agentQuery = useGetAgentAnalyticsQuery(range, {
    skip: user?.role !== 'AGENT',
  })

  const isLoading =
    user?.role === 'ADMIN' ? adminQuery.isLoading : agentQuery.isLoading
  const isError =
    user?.role === 'ADMIN' ? adminQuery.isError : agentQuery.isError

  if (isLoading) return <Loader label="Loading analytics..." />
  if (isError) {
    return (
      <EmptyState
        title="Unable to load analytics"
        description="The analytics data could not be retrieved."
      />
    )
  }

  if (user?.role === 'AGENT') {
    const analytics = agentQuery.data?.data.analytics
    if (!analytics) {
      return (
        <EmptyState
          title="No analytics available"
          description="Agent analytics will appear after tickets are assigned."
        />
      )
    }
    const cards = [
      { label: 'Assigned', value: analytics.assigned, icon: TicketCheck },
      { label: 'Open / in progress', value: analytics.open, icon: Clock3 },
      { label: 'High priority', value: analytics.highPriority, icon: AlertCircle },
      { label: 'Resolved', value: analytics.resolved, icon: UserRound },
    ]

    return (
      <AnalyticsShell
        startDate={startDate}
        endDate={endDate}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
      >
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon
            return (
              <section key={card.label} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">{card.label}</p>
                  <Icon size={18} className="text-indigo-600" />
                </div>
                <p className="mt-4 text-3xl font-semibold text-slate-900">{card.value}</p>
              </section>
            )
          })}
        </div>
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Average resolution time</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">
            {analytics.averageResolutionHours} hours
          </p>
        </section>
      </AnalyticsShell>
    )
  }

  const analytics = adminQuery.data?.data.analytics
  if (!analytics) {
    return (
      <EmptyState
        title="No analytics available"
        description="Admin analytics will appear after tickets exist."
      />
    )
  }

  const totals = analytics.totals

  return (
    <AnalyticsShell
      startDate={startDate}
      endDate={endDate}
      onStartDateChange={setStartDate}
      onEndDateChange={setEndDate}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Total tickets', totals.totalTickets],
          ['Open tickets', totals.openTickets],
          ['In progress', totals.inProgressTickets],
          ['Resolved tickets', totals.resolvedTickets],
        ].map(([label, value]) => (
          <section key={label} className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{value}</p>
          </section>
        ))}
      </div>

      <section className="grid gap-6 xl:grid-cols-2">
        <ChartCard title="Ticket trends">
          {analytics.ticketDistribution.monthlyTrends.length === 0 ? (
            <EmptyState title="No trend data" description="No tickets exist in this date range." />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={analytics.ticketDistribution.monthlyTrends}>
                <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" />
                <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#4F46E5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Tickets by status">
          {analytics.ticketDistribution.byStatus.length === 0 ? (
            <EmptyState title="No status data" description="No tickets exist in this date range." />
          ) : (
            <DistributionPie
              data={analytics.ticketDistribution.byStatus.map((item) => ({
                name: item._id,
                value: item.count,
              }))}
            />
          )}
        </ChartCard>

        <ChartCard title="Tickets by priority">
          {analytics.ticketDistribution.byPriority.length === 0 ? (
            <EmptyState title="No priority data" description="No tickets exist in this date range." />
          ) : (
            <DistributionPie
              data={analytics.ticketDistribution.byPriority.map((item) => ({
                name: item._id,
                value: item.count,
              }))}
            />
          )}
        </ChartCard>

        <ChartCard title="Tickets by category">
          {analytics.ticketDistribution.byCategory.length === 0 ? (
            <EmptyState title="No category data" description="No tickets exist in this date range." />
          ) : (
            <DistributionPie
              data={analytics.ticketDistribution.byCategory.map((item) => ({
                name: item.name,
                value: item.count,
              }))}
            />
          )}
        </ChartCard>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <ChartCard title="Average resolution time">
          <p className="text-3xl font-semibold text-slate-900">
            {totals.averageResolutionHours} hours
          </p>
        </ChartCard>
        <ChartCard title="Agent performance">
          {analytics.agentWorkload.length === 0 ? (
            <p className="text-sm text-slate-500">No assigned work yet.</p>
          ) : (
            <div className="space-y-3">
              {analytics.agentWorkload.map((agent) => (
                <div key={agent.agentId} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-3">
                  <span className="text-sm font-medium text-slate-700">{agent.name}</span>
                  <span className="text-sm font-semibold text-indigo-600">{agent.count} tickets</span>
                </div>
              ))}
            </div>
          )}
        </ChartCard>
      </section>
    </AnalyticsShell>
  )
}

function AnalyticsShell({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  children,
}: {
  startDate: string
  endDate: string
  onStartDateChange: (value: string) => void
  onEndDateChange: (value: string) => void
  children: React.ReactNode
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Reports</p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-900">Analytics</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            id="startDate"
            type="date"
            label="Start date"
            value={startDate}
            onChange={(event) => onStartDateChange(event.target.value)}
          />
          <Input
            id="endDate"
            type="date"
            label="End date"
            value={endDate}
            onChange={(event) => onEndDateChange(event.target.value)}
          />
        </div>
      </div>
      {children}
    </div>
  )
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h3 className="font-semibold text-slate-900">{title}</h3>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function DistributionPie({ data }: { data: Array<{ name: string; value: number }> }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={55}
          outerRadius={95}
          paddingAngle={3}
        >
          {data.map((item, index) => (
            <Cell key={item.name} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  )
}
