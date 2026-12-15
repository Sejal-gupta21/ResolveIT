import { useState } from 'react'

import { EmptyState } from '../../components/common/EmptyState'
import { Loader } from '../../components/common/Loader'
import { Pagination } from '../../components/common/Pagination'
import { TicketFilters } from '../../components/tickets/TicketFilters'
import { TicketTable } from '../../components/tickets/TicketTable'
import { useGetTicketsQuery } from '../../features/tickets/ticketApi'

export function AssignedTicketsPage() {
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

  const allTickets = data?.data.tickets ?? []
  const tickets = search.trim()
    ? allTickets.filter((ticket) =>
        `${ticket.ticketNumber} ${ticket.subject}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      )
    : allTickets

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">Agent workspace</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-900">My assigned tickets</h2>
      </div>

      <TicketFilters
        status={status}
        priority={priority}
        search={search}
        onStatusChange={(value) => {
          setStatus(value)
          setPage(1)
        }}
        onPriorityChange={(value) => {
          setPriority(value)
          setPage(1)
        }}
        onSearch={setSearch}
      />

      {isLoading && <Loader label="Loading assigned tickets..." />}
      {isError && (
        <EmptyState
          title="Unable to load assigned tickets"
          description="Check your connection and try again."
        />
      )}
      {!isLoading && !isError && tickets.length === 0 && (
        <EmptyState
          title="No assigned tickets found"
          description="Adjust the filters or wait for a ticket to be assigned."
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
