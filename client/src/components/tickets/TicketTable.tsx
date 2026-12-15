import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { memo } from 'react'

import type { TicketSummary } from '../../types'
import { Badge } from '../common/Badge'

function statusTone(status: TicketSummary['status']) {
  if (status === 'RESOLVED' || status === 'CLOSED') return 'green'
  if (status === 'IN_PROGRESS') return 'blue'
  if (status === 'WAITING_FOR_CUSTOMER') return 'amber'
  return 'slate'
}

function priorityTone(priority: TicketSummary['priority']) {
  if (priority === 'URGENT') return 'red'
  if (priority === 'HIGH') return 'amber'
  if (priority === 'MEDIUM') return 'blue'
  return 'slate'
}

export const TicketTable = memo(function TicketTable({ tickets }: { tickets: TicketSummary[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-3 font-semibold">Ticket</th>
            <th className="px-5 py-3 font-semibold">Status</th>
            <th className="px-5 py-3 font-semibold">Priority</th>
            <th className="px-5 py-3 font-semibold">Category</th>
            <th className="px-5 py-3 font-semibold">Created</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {tickets.map((ticket) => (
            <tr key={ticket._id} className="hover:bg-slate-50">
              <td className="px-5 py-4">
                <Link to={`/tickets/${ticket._id}`} className="font-semibold text-slate-900 hover:text-indigo-600">
                  {ticket.ticketNumber}
                </Link>
                <p className="mt-1 max-w-sm truncate text-slate-500">{ticket.subject}</p>
              </td>
              <td className="px-5 py-4">
                <Badge tone={statusTone(ticket.status)}>{ticket.status.replaceAll('_', ' ')}</Badge>
              </td>
              <td className="px-5 py-4">
                <Badge tone={priorityTone(ticket.priority)}>{ticket.priority}</Badge>
              </td>
              <td className="px-5 py-4 text-slate-600">
                {typeof ticket.categoryId === 'string' ? 'Category' : ticket.categoryId.name}
              </td>
              <td className="px-5 py-4 text-slate-500">
                {format(new Date(ticket.createdAt), 'dd MMM yyyy')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
})
