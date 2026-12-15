import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'

import { Button } from '../../components/common/Button'
import { EmptyState } from '../../components/common/EmptyState'
import { Loader } from '../../components/common/Loader'
import { Pagination } from '../../components/common/Pagination'
import { TicketFilters } from '../../components/tickets/TicketFilters'
import { TicketTable } from '../../components/tickets/TicketTable'
import { useGetTicketsQuery } from '../../features/tickets/ticketApi'

export function MyTicketsPage() {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [search, setSearch] = useState('')

  const { data, isLoading, isError } = useGetTicketsQuery({
    page,
    limit: 20,
    status: status || undefined,
    priority: priority || undefined,
  })

  const tickets = useMemo(() => {
    const allTickets = data?.data.tickets ?? []
    if (!search.trim()) return allTickets
    const term = search.toLowerCase()
    return allTickets.filter((ticket) =>
      `${ticket.ticketNumber} ${ticket.subject}`.toLowerCase().includes(term),
    )
  }, [data, search])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Support requests</p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-900">My tickets</h2>
        </div>
        <Link to="/tickets/new">
          <Button><Plus size={16} />Create ticket</Button>
        </Link>
      </div>

      <TicketFilters
        status={status}
        priority={priority}
        search={search}
        onStatusChange={(value) => { setStatus(value); setPage(1) }}
        onPriorityChange={(value) => { setPriority(value); setPage(1) }}
        onSearch={setSearch}
      />

      {isLoading && <Loader label="Loading tickets..." />}
      {isError && (
        <EmptyState title="Unable to load tickets" description="Check your connection and try again." />
      )}
      {!isLoading && !isError && tickets.length === 0 && (
        <EmptyState
          title="No tickets found"
          description="Create a support request or adjust your filters."
          action={<Link to="/tickets/new"><Button>Create ticket</Button></Link>}
        />
      )}
      {!isLoading && tickets.length > 0 && <TicketTable tickets={tickets} />}

      {data?.data.pagination && (
        <Pagination
          page={data.data.pagination.page}
          totalPages={data.data.pagination.totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  )
}
