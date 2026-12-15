# ResolveIT Browser Testing

Browser tests use Playwright with Chromium.

## Requirements

- Local MongoDB Server
- Node.js dependencies installed
- Playwright Chromium installed

Install Chromium once:

```powershell
cd client
npx playwright install chromium
```

## Run

From the workspace root:

```powershell
npm run test:e2e
```

Run headed mode:

```powershell
cd client
npm run test:e2e:headed
```

The Playwright runner:

1. Resets `resolveit_e2e_test`.
2. Seeds Customer, Agent and Admin accounts.
3. Starts the backend on port `5052`.
4. Starts Vite on port `5175`.
5. Executes Chromium journeys.

The E2E database name must end in `_test`.

## Test Accounts

- Customer: `e2e-customer@resolveit.test`
- Agent: `e2e-agent@resolveit.test`
- Admin: `e2e-admin@resolveit.test`
- Password: `E2EPassword123!`

## Covered Journeys

- Customer registration
- Customer ticket creation and details
- Public customer comments
- Agent assigned tickets
- Agent public replies
- Agent internal notes
- Customer internal-note privacy
- Agent status updates
- Admin category management
- Admin user visibility
- Admin analytics
- Notifications
- Notification mark-all
- Settings persistence after logout/login
