# ResolveIT Security Audit

## Authentication

- Passwords are hashed with bcrypt before storage.
- Password hashes are excluded from user JSON responses.
- JWTs use HS256 and expire after seven days.
- Authentication middleware validates the algorithm and reloads the active user.
- Inactive accounts are rejected.
- Authentication cookies are HttpOnly and use `lax` locally or `none`/secure in production.

## Authorization

- Public registration only creates CUSTOMER users.
- Role allowlists are enforced in Express middleware.
- Ticket access is restricted by customer ownership or agent assignment.
- Admin-only category and user operations are protected by `authorize("ADMIN")`.
- Customers are rejected from internal-comment creation.
- Notification and preference reads are scoped to the authenticated user.

## Request and Response Safety

- Zod validates authentication, ticket, comment, preference and push payloads.
- JSON and URL-encoded bodies are limited to 64 KB.
- API rate limiting is enabled.
- Authentication endpoints use a stricter limiter.
- Helmet security headers are enabled.
- CORS requires an exact configured origin.
- Production errors do not include stack traces or raw internal errors.
- Development logs include more detail only outside production.

## Database and Secrets

- MongoDB is accessed through Mongoose and ObjectId references.
- Integration and E2E database names must end with `_test`.
- Reset scripts reject production reset operations.
- JWT, Resend and VAPID secrets are environment variables.
- `.env` files are excluded from Git.
- Demo passwords are development-only and are not active production credentials.

## Push and Email

- Push endpoints must use HTTPS.
- Push subscriptions are limited to 10 per user.
- Expired push subscriptions are removed.
- Email delivery is disabled unless Resend credentials are complete.
- External delivery failures are isolated from ticket operations.

## Known Deployment Responsibilities

- Rotate all production secrets before deployment.
- Configure a stable production CORS origin.
- Restrict MongoDB Atlas network access.
- Configure VAPID subject and HTTPS for browser push.
- Verify secure `SameSite=None` cookie behavior over HTTPS.
