# ResolveIT Notification Delivery

ResolveIT preserves its in-app notification system. External delivery is
optional and never blocks ticket or comment operations.

## Email

Set `EMAIL_PROVIDER=resend` to enable email delivery.

```text
EMAIL_PROVIDER=resend
RESEND_API_KEY=<provider-secret>
EMAIL_FROM=<verified-sender@example.com>
```

The no-provider configuration is:

```text
EMAIL_PROVIDER=none
```

Email delivery respects `preferences.emailNotifications`. Provider failures are
logged and do not change ticket, comment or notification database operations.
Resend may have usage limits or paid pricing. Obtain explicit approval before
enabling a paid account.

Templates escape ticket/user-supplied text before HTML output.

## Browser Push

Web Push uses standards-based VAPID subscriptions.

Configure:

```text
VAPID_PUBLIC_KEY=<public-key>
VAPID_PRIVATE_KEY=<private-key>
VAPID_SUBJECT=mailto:admin@example.com
```

Never expose `VAPID_PRIVATE_KEY` to the frontend.

The frontend registers `/sw.js`, requests browser notification permission and
POSTs subscriptions to:

- `GET /api/notifications/push/public-key`
- `POST /api/notifications/push/subscribe`
- `POST /api/notifications/push/unsubscribe`

Subscriptions are limited to 10 per user and removed for HTTP 404/410
responses from push delivery.

Browser push respects `preferences.desktopNotifications`. If push or VAPID is
unavailable, in-app notifications continue to work.
