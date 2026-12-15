import { format } from 'date-fns'
import { Link } from 'react-router-dom'

import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { EmptyState } from '../../components/common/EmptyState'
import { Loader } from '../../components/common/Loader'
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from '../../features/notifications/notificationApi'

export function NotificationsPage() {
  const { data, isLoading } = useGetNotificationsQuery()
  const [markRead] = useMarkNotificationReadMutation()
  const [markAllRead, { isLoading: markingAll }] =
    useMarkAllNotificationsReadMutation()

  const notifications = data?.data.notifications ?? []

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Inbox</p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-900">
            Notifications
          </h2>
        </div>
        <Button
          variant="secondary"
          disabled={markingAll || data?.data.unreadCount === 0}
          onClick={() => markAllRead()}
        >
          {markingAll ? 'Updating...' : 'Mark all read'}
        </Button>
      </div>

      {isLoading && <Loader label="Loading notifications..." />}
      {!isLoading && notifications.length === 0 && (
        <EmptyState
          title="No notifications"
          description="New ticket and support activity will appear here."
        />
      )}
      {notifications.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          {notifications.map((notification) => (
            <article
              key={notification._id}
              className={`flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 last:border-0 ${
                notification.isRead ? '' : 'bg-indigo-50/40'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {notification.title}
                  </h3>
                  {!notification.isRead && <Badge tone="blue">Unread</Badge>}
                </div>
                {notification.relatedTicketId ? (
                  <Link
                    to={`/tickets/${notification.relatedTicketId}`}
                    className="mt-1 block text-sm text-slate-600 hover:text-indigo-600"
                  >
                    {notification.message}
                  </Link>
                ) : (
                  <p className="mt-1 text-sm text-slate-600">
                    {notification.message}
                  </p>
                )}
                <time className="mt-2 block text-xs text-slate-400">
                  {format(new Date(notification.createdAt), 'dd MMM yyyy, HH:mm')}
                </time>
              </div>
              {!notification.isRead && (
                <button
                  type="button"
                  onClick={() => markRead(notification._id)}
                  className="shrink-0 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Mark read
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
