import { useState, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import { format } from 'date-fns'

import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { EmptyState } from '../../components/common/EmptyState'
import { Loader } from '../../components/common/Loader'
import { Select } from '../../components/common/Select'
import {
  useCreateCommentMutation,
  useGetActivitiesQuery,
  useGetCommentsQuery,
  useGetTicketQuery,
  useUpdateTicketStatusMutation,
  useUpdateTicketPriorityMutation,
} from '../../features/tickets/ticketApi'
import { useAppSelector } from '../../hooks/hooks'
import {
  useAssignTicketMutation,
  useGetUsersQuery,
} from '../../features/admin/adminApi'

export function TicketDetailsPage() {
  const { id = '' } = useParams()
  const { user } = useAppSelector((state) => state.auth)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isInternal, setIsInternal] = useState(false)
  const ticketQuery = useGetTicketQuery(id)
  const commentsQuery = useGetCommentsQuery(id)
  const activitiesQuery = useGetActivitiesQuery(id)
  const [createComment, { isLoading: commentLoading }] = useCreateCommentMutation()
  const [updateStatus, { isLoading: statusLoading }] = useUpdateTicketStatusMutation()
  const [updatePriority, { isLoading: priorityLoading }] =
    useUpdateTicketPriorityMutation()
  const [assignTicket, { isLoading: assigning }] = useAssignTicketMutation()
  const agentsQuery = useGetUsersQuery(
    { role: 'AGENT', limit: 100 },
    { skip: user?.role !== 'ADMIN' },
  )

  if (ticketQuery.isLoading) return <Loader label="Loading ticket..." />
  if (ticketQuery.isError || !ticketQuery.data) {
    return (
      <EmptyState
        title="Ticket unavailable"
        description="The ticket could not be loaded or you do not have access."
      />
    )
  }

  const ticket = ticketQuery.data.data.ticket
  const category =
    typeof ticket.categoryId === 'string' ? 'Not available' : ticket.categoryId.name

  const submitComment = async (event: FormEvent) => {
    event.preventDefault()
    setErrorMessage('')
    if (!message.trim()) {
      setErrorMessage('Enter a message before submitting.')
      return
    }

    try {
      await createComment({
        id,
        message: message.trim(),
        isInternal: user?.role !== 'CUSTOMER' ? isInternal : false,
      }).unwrap()
      setMessage('')
      setIsInternal(false)
    } catch (error) {
      const messageText =
        typeof error === 'object' && error && 'data' in error
          ? String((error as { data?: { message?: string } }).data?.message ?? 'Unable to add comment')
          : 'Unable to add comment'
      setErrorMessage(messageText)
    }
  }

  const reopenTicket = async () => {
    await updateStatus({ id, status: 'OPEN' }).unwrap()
  }

  const comments = commentsQuery.data?.data.comments ?? []
  const activities = activitiesQuery.data?.data.activities ?? []

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-indigo-600">{ticket.ticketNumber}</p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-900">{ticket.subject}</h2>
        </div>
        {user?.role === 'CUSTOMER' && ticket.status === 'RESOLVED' && (
          <Button variant="secondary" onClick={reopenTicket} disabled={statusLoading}>
            {statusLoading ? 'Reopening...' : 'Reopen ticket'}
          </Button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-semibold text-slate-900">Description</h3>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {ticket.description}
            </p>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="font-semibold text-slate-900">Conversation</h3>
            </div>
            <div className="space-y-4 p-5">
              {commentsQuery.isLoading && <Loader label="Loading comments..." />}
              {comments.length === 0 && !commentsQuery.isLoading && (
                <EmptyState title="No comments yet" description="Start the conversation by replying below." />
              )}
              {comments.map((comment) => {
                const author =
                  typeof comment.authorId === 'string'
                    ? 'Support'
                    : comment.authorId.name
                return (
                  <article
                    key={comment._id}
                    className={`rounded-lg p-4 ${
                      comment.isInternal
                        ? 'border border-amber-200 bg-amber-50'
                        : 'bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-slate-800">
                        {author}
                        {comment.isInternal && (
                          <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">
                            Internal
                          </span>
                        )}
                      </p>
                      <time className="text-xs text-slate-400">
                        {format(new Date(comment.createdAt), 'dd MMM yyyy, HH:mm')}
                      </time>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                      {comment.message}
                    </p>
                  </article>
                )
              })}
            </div>
            <form onSubmit={submitComment} className="border-t border-slate-100 p-5">
              {errorMessage && (
                <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {errorMessage}
                </p>
              )}
              <textarea
                rows={4}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                placeholder={
                  isInternal
                    ? 'Write an internal note...'
                    : 'Write a public reply...'
                }
              />
              {user?.role === 'AGENT' || user?.role === 'ADMIN' ? (
                <label className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    checked={isInternal}
                    onChange={(event) => setIsInternal(event.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                  Mark as internal note
                </label>
              ) : null}

              {user?.role === 'ADMIN' ? (
                <div className="mt-5 border-t border-slate-100 pt-5">
                  <Select
                    label="Assigned agent"
                    value={
                      typeof ticket.assignedTo === 'string'
                        ? ticket.assignedTo
                        : ticket.assignedTo?._id ?? ''
                    }
                    disabled={assigning || agentsQuery.isLoading}
                    onChange={(event) =>
                      assignTicket({
                        id,
                        assignedTo: event.target.value || null,
                      })
                    }
                  >
                    <option value="">Unassigned</option>
                    {agentsQuery.data?.data.users.map((agent) => (
                      <option key={agent.id} value={agent.id}>
                        {agent.name}
                      </option>
                    ))}
                  </Select>
                </div>
              ) : null}
              <div className="mt-3 flex justify-end">
                <Button type="submit" disabled={commentLoading}>
                  {commentLoading ? 'Sending...' : 'Send reply'}
                </Button>
              </div>
            </form>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold text-slate-900">Ticket details</h3>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="text-slate-400">Status</dt>
                <dd className="mt-1">
                  <Badge tone={ticket.status === 'RESOLVED' || ticket.status === 'CLOSED' ? 'green' : 'blue'}>
                    {ticket.status.replaceAll('_', ' ')}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Priority</dt>
                <dd className="mt-1 font-medium text-slate-700">{ticket.priority}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Category</dt>
                <dd className="mt-1 font-medium text-slate-700">{category}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Created</dt>
                <dd className="mt-1 font-medium text-slate-700">
                  {format(new Date(ticket.createdAt), 'dd MMM yyyy, HH:mm')}
                </dd>
              </div>
            </dl>

            {user?.role === 'AGENT' || user?.role === 'ADMIN' ? (
              <div className="mt-5 space-y-4 border-t border-slate-100 pt-5">
                <Select
                  label="Status"
                  value={ticket.status}
                  disabled={statusLoading}
                  onChange={(event) =>
                    updateStatus({
                      id,
                      status: event.target.value as typeof ticket.status,
                    })
                  }
                >
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In progress</option>
                  <option value="WAITING_FOR_CUSTOMER">Waiting for customer</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                </Select>
                <Select
                  label="Priority"
                  value={ticket.priority}
                  disabled={priorityLoading}
                  onChange={(event) =>
                    updatePriority({
                      id,
                      priority: event.target.value as typeof ticket.priority,
                    })
                  }
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </Select>
              </div>
            ) : null}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold text-slate-900">Recent activity</h3>
            {activitiesQuery.isLoading && <Loader label="Loading activity..." />}
            {activities.length === 0 && !activitiesQuery.isLoading && (
              <p className="mt-3 text-sm text-slate-500">No activity recorded.</p>
            )}
            <ul className="mt-4 space-y-4">
              {activities.slice(0, 8).map((activity) => (
                <li key={activity._id} className="border-l-2 border-indigo-200 pl-3">
                  <p className="text-sm text-slate-700">{activity.description}</p>
                  <time className="mt-1 block text-xs text-slate-400">
                    {format(new Date(activity.createdAt), 'dd MMM yyyy, HH:mm')}
                  </time>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  )
}
