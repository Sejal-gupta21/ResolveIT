# ResolveIT API Reference

All API routes use the `/api` prefix. Responses use:

```json
{
  "success": true,
  "message": "Success message",
  "data": {}
}
```

Error responses use:

```json
{
  "success": false,
  "message": "Error message",
  "errors": []
}
```

## Authentication

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a customer |
| POST | `/api/auth/login` | Public | Login and set authentication cookie |
| POST | `/api/auth/logout` | Public | Clear authentication cookie |
| GET | `/api/auth/me` | Authenticated | Restore the current session |

## Health

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | API health check |

## Tickets

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| POST | `/api/tickets` | Customer | Create a ticket |
| GET | `/api/tickets` | Authenticated | List permitted tickets |
| GET | `/api/tickets/:id` | Authenticated | Retrieve one permitted ticket |
| PATCH | `/api/tickets/:id` | Permitted roles | Update ticket fields |
| PATCH | `/api/tickets/:id/status` | Permitted roles | Update status |
| PATCH | `/api/tickets/:id/assign` | Admin | Assign or unassign an agent |
| PATCH | `/api/tickets/:id/priority` | Agent, Admin | Update priority |

## Comments and Activities

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| POST | `/api/tickets/:id/comments` | Authenticated | Add public comment or permitted internal note |
| GET | `/api/tickets/:id/comments` | Authenticated | Retrieve permitted comments |
| GET | `/api/tickets/:id/activities` | Authenticated | Retrieve permitted ticket activity |

## Users

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | `/api/users` | Admin | List users |
| GET | `/api/users/:id` | Admin | Retrieve a user |
| PATCH | `/api/users/:id` | Admin | Update user fields or role |
| PATCH | `/api/users/:id/status` | Admin | Activate or deactivate a user |

## Categories

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | `/api/categories` | Authenticated | List active categories |
| GET | `/api/categories/manage` | Admin | List categories for management |
| POST | `/api/categories` | Admin | Create a category |
| PATCH | `/api/categories/:id` | Admin | Update or deactivate a category |
| DELETE | `/api/categories/:id` | Admin | Delete an unreferenced category |

## Notifications

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | `/api/notifications` | Authenticated | List personal notifications |
| PATCH | `/api/notifications/:id/read` | Authenticated | Mark one notification read |
| PATCH | `/api/notifications/read-all` | Authenticated | Mark all notifications read |

## Analytics

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | `/api/analytics/admin` | Admin | Administrative totals and distributions |
| GET | `/api/analytics/agent` | Agent, Admin | Agent workload metrics |
| GET | `/api/analytics/customer` | Customer | Customer ticket totals |

## Authentication Behavior

- The JWT is stored as the HttpOnly cookie `resolveit_token`.
- Frontend JavaScript cannot read or modify the authentication cookie.
- Authentication middleware verifies the token and reloads the current active user.
- Authorization middleware applies role allowlists.
- Frontend route protection does not replace backend authorization.
