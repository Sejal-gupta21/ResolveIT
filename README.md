# ResolveIT

ResolveIT is a full-stack helpdesk and ticket management system for customers,
support agents and administrators.

## Features

- Secure cookie-based JWT authentication
- Customer, agent and administrator roles
- Ticket creation, filtering, pagination and assignment
- Public comments and private agent/admin notes
- Ticket status and priority workflows
- Append-style ticket activity history
- Personal notifications and unread counts
- Customer, agent and admin dashboards
- MongoDB aggregation analytics
- Responsive professional SaaS dashboard interface

## Technology Stack

### Frontend

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Redux Toolkit
- RTK Query
- React Router
- React Hook Form
- Zod
- Lucide React
- Recharts
- date-fns

### Backend

- Node.js
- Express
- TypeScript
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Zod
- Helmet
- CORS
- express-rate-limit

### Testing

- Jest
- ts-jest
- Supertest
- Oxlint
- ESLint

## Architecture

```text
React / RTK Query
        |
        v
Express Routes
        |
        v
Authentication / Authorization / Validation
        |
        v
Controllers
        |
        v
Services
        |
        v
Mongoose Models
        |
        v
MongoDB
```

Backend source is organized around routes, middleware, controllers, services,
models, validators and utilities.

## Database Collections

| Collection | Purpose |
|---|---|
| Users | Customer, agent and admin accounts |
| Tickets | Customer support requests |
| Comments | Public replies and private internal notes |
| Categories | Ticket classification |
| Notifications | Personal unread and read events |
| Activities | Append-only ticket change history |

Related documents use Mongoose ObjectId references instead of duplicated
documents. Ticket filtering and role ownership use compound MongoDB indexes.

## Local Setup

### Prerequisites

- Node.js 20 or newer
- npm
- MongoDB Community Server or MongoDB Atlas

### Install

```powershell
cd ResolveIT
npm install
npm install --prefix client
npm install --prefix server
```

### Configure

Copy the environment examples:

```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

For local Windows development, MongoDB Server 9.0.9 can be installed with:

```powershell
winget install --id MongoDB.Server --source winget
```

The MongoDB Windows service can run on the default
`mongodb://127.0.0.1:27017` endpoint.

Set `MONGODB_URI`, `JWT_SECRET` and `CLIENT_ORIGIN` in `server/.env`.

Example:

```text
NODE_ENV=development
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/resolveit
JWT_SECRET=<at-least-32-random-characters>
```

Set `VITE_API_URL` in `client/.env`:

```text
VITE_API_URL=http://localhost:5000/api
```

### Run

Run both applications:

```powershell
npm run dev
```

Or run individually:

```powershell
npm run dev --prefix server
npm run dev --prefix client
```

### Seed the database

For local development only, set a unique `SEED_PASSWORD` of at least 16
characters in the ignored `server/.env` file, then run:

```powershell
npm run seed --prefix server
```

The seed command refuses to run when `NODE_ENV=production`. It creates or
updates the local demo accounts and categories and adds one sample ticket if it
does not already exist. Never run this script against a production database.

The seed creates:

- `admin@resolveit.local`
- `agent@resolveit.local`
- `customer@resolveit.local`
- Active Technical Support, Account Access and Billing categories
- One sample assigned ticket

All demo accounts use the local-only `SEED_PASSWORD` value.

To clear only a non-production database:

```powershell
npm run db:reset --prefix server
npm run seed --prefix server
```

Frontend:

```text
http://localhost:5173
```

Backend health check:

```text
http://localhost:5000/api/health
```

## Quality Commands

```powershell
npm run build
npm run lint
npm test
npm run test:e2e
```

Backend test details:

```powershell
npm test --prefix server
npm run test:watch --prefix server
```

Run the database integration suite:

```powershell
npm run test:integration --prefix server
```

The integration runner requires MongoDB and uses only a database whose name
ends with `_test`. It resets that database before and after the test run. Set
`TEST_MONGODB_URI` in the shell to use a different isolated test database.

## API Summary

See [API.md](API.md) for endpoint documentation.

Main route groups:

- `/api/auth`
- `/api/tickets`
- `/api/users`
- `/api/categories`
- `/api/notifications`
- `/api/analytics`

## Demo Accounts

Demo account credentials should be created locally or in a deployment database.
Do not place real passwords in source control.

Suggested setup process:

1. Register a customer through `/register`.
2. Promote that account to `AGENT` or `ADMIN` using an existing administrator.
3. Create category records from the admin Categories page.
4. Create, assign and update test tickets.

## Screenshots

Add final screenshots to `docs/screenshots/` after deployment and link them here.

## Deployment

Deployment configuration and provider setup are documented in
[DEPLOYMENT.md](DEPLOYMENT.md).

Email and Web Push configuration is documented in
[NOTIFICATIONS.md](NOTIFICATIONS.md).

Frontend performance measurements are documented in
[PERFORMANCE.md](PERFORMANCE.md).

The security review is documented in [SECURITY.md](SECURITY.md).

- Frontend target: Vercel
- Backend target: Render
- Database target: MongoDB Atlas

## Security

- Password hashes are never returned by user APIs.
- Public registration only creates customer accounts.
- All role checks are enforced on the backend.
- Authentication uses HttpOnly JWT cookies.
- CORS, Helmet and authentication rate limiting are enabled.
- Internal comments are filtered for customers.
- Sensitive configuration is supplied through environment variables.

## Implementation Status

Completed:

- Backend foundation and models
- Authentication and authorization
- Ticket and comment workflows
- Role dashboards
- User and category administration
- Aggregated analytics
- Notifications
- Testing configuration
- Deployment configuration
- Local MongoDB database installation and connection
- Database seed and reset scripts
- Live MongoDB authentication and ticket workflow verification

Future integration work:

- Optional email delivery
- Database-backed browser notification preferences
- MongoDB-backed integration test database
- Production provider account deployment
- API and UI screenshot documentation
