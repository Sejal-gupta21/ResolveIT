self.addEventListener('push', (event) => {
  let payload = {
    title: 'ResolveIT',
    body: 'You have a new notification',
    url: '/notifications',
  }

  if (event.data) {
    try {
      const received = event.data.json()
      payload = {
        title: received.title ?? payload.title,
        body: received.body ?? payload.body,
        url: received.data?.url ?? payload.url,
      }
    } catch {
      payload.body = event.data.text()
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      data: { url: payload.url },
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const targetUrl = event.notification.data?.url ?? '/notifications'
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.navigate(targetUrl)
          return client.focus()
        }
      }
      return self.clients.openWindow(targetUrl)
    }),
  )
})
