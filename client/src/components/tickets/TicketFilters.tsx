import { Search } from 'lucide-react'

import { Select } from '../common/Select'

interface TicketFiltersProps {
  status: string
  priority: string
  onStatusChange: (value: string) => void
  onPriorityChange: (value: string) => void
  onSearch: (value: string) => void
  search: string
}

export function TicketFilters({
  status,
  priority,
  onStatusChange,
  onPriorityChange,
  onSearch,
  search,
}: TicketFiltersProps) {
  return (
    <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_180px_180px]">
      <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3">
        <Search size={16} className="text-slate-400" />
        <input
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          className="w-full bg-transparent text-sm outline-none"
          placeholder="Search subject..."
          aria-label="Search tickets"
        />
      </label>
      <Select value={status} aria-label="Filter by status" onChange={(event) => onStatusChange(event.target.value)}>
        <option value="">All statuses</option>
        <option value="OPEN">Open</option>
        <option value="IN_PROGRESS">In progress</option>
        <option value="WAITING_FOR_CUSTOMER">Waiting for customer</option>
        <option value="RESOLVED">Resolved</option>
        <option value="CLOSED">Closed</option>
      </Select>
      <Select value={priority} aria-label="Filter by priority" onChange={(event) => onPriorityChange(event.target.value)}>
        <option value="">All priorities</option>
        <option value="LOW">Low</option>
        <option value="MEDIUM">Medium</option>
        <option value="HIGH">High</option>
        <option value="URGENT">Urgent</option>
      </Select>
    </div>
  )
}
