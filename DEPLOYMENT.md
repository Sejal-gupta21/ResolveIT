# ResolveIT Deployment Guide

This guide deploys the frontend to Vercel, the API to Render, and the database
to MongoDB Atlas. The example values below are placeholders; never put real
credentials in this file or in Git.

## 1. Review and push the project to GitHub

Create a new GitHub repository. A private repository is a sensible default
while you are getting started. In PowerShell, from the ResolveIT project root:

```powershell
git status --short
git check-ignore -v server/.env client/.env
git add -A
git diff --cached --check
git status --short
```

Confirm `server/.env` and `client/.env` do not appear in the staged files. The
`.env.example` files are safe templates containing placeholders; the actual
`.env` files are ignored. Then commit and push:

```powershell
git commit -m "Prepare ResolveIT for deployment"
git branch --show-current
git remote -v
```

If no `origin` remote is listed, add the URL of the GitHub repository you
created, then push the current branch:

```powershell
git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPOSITORY>.git
git push -u origin <YOUR-BRANCH>
```

Replace the angle-bracketed values with your GitHub username, repository name,
and the branch printed by `git branch --show-current`.

## 2. Create the production database in MongoDB Atlas

1. Create an Atlas project and cluster.
2. In **Database Access**, create a database user with a unique, generated
   password. Grant it read/write access only to the `resolveit` database.
3. In **Network Access**, add the outbound IP ranges shown in your Render
   service's dashboard after creating that service (step 4). Do not use
   `0.0.0.0/0` for a production database.
4. In **Connect → Drivers**, copy the Node.js connection string. Replace its
   username and password with the Atlas database user's values and set the
   database path to `/resolveit`. URL-encode special characters in the
   username or password.
5. Keep this URI for the Render `MONGODB_URI` setting. Do not commit it.

This is a new production database; it does not automatically include data from
your local MongoDB instance.

## 3. Deploy the frontend to Vercel

1. In Vercel, choose **Add New → Project** and import the GitHub repository.
2. Set **Root Directory** to `client`.
3. Use the Vite framework preset, build command `npm run build`, and output
   directory `dist`. The `client/vercel.json` file provides the SPA route
   rewrite and response headers.
4. Add the environment variable `VITE_API_URL`. For the first deployment, use
   a temporary value such as
   `https://replace-after-render-deploy.onrender.com/api`.
5. Deploy and copy the resulting production Vercel URL, for example
   `https://your-project.vercel.app`. The API will not work until the Render
   service is deployed and the temporary API URL is replaced.

## 4. Deploy the backend to Render

1. In Render, create a **Blueprint** and connect the same GitHub repository.
   Render will read the root-level `render.yaml`; confirm the service is named
   `resolveit-api` and its root directory is `server`.
2. Set the Blueprint's `CLIENT_ORIGIN` to the exact production Vercel URL from
   step 3 (scheme included, no trailing slash).
3. Set `MONGODB_URI` to the Atlas connection string from step 2.
4. Keep `NODE_ENV=production` and `PORT=10000`. Render generates the
   `JWT_SECRET` using the Blueprint; use a random secret of at least 32
   characters if configuring the service manually instead.
5. Create the service. In its dashboard, find the outbound IP addresses/ranges
   and add them to the Atlas **Network Access** list from step 2. If the
   service failed its first start before the Atlas allowlist was ready, restart
   or redeploy it after adding the ranges.
6. Copy the Render service's public HTTPS URL. Check
   `https://<YOUR-RENDER-SERVICE>.onrender.com/api/health`; it should report a
   healthy API and `database: "connected"`.

If configuring Render manually rather than using the Blueprint, use:

- Root directory: `server`
- Runtime: Node
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Health check path: `/api/health`
- Required variables: `NODE_ENV=production`, `PORT=10000`,
  `CLIENT_ORIGIN`, `MONGODB_URI`, `JWT_SECRET`
- Optional email and push providers can be configured later; they are not
  required to run the application.

## 5. Connect Vercel to Render

1. In Vercel, open the project **Settings → Environment Variables**.
2. Replace `VITE_API_URL` with the exact Render URL followed by `/api`, for
   example `https://resolveit-api.onrender.com/api`.
3. Apply it to the **Production** environment and trigger a new production
   deployment.
4. Ensure Render's `CLIENT_ORIGIN` still exactly matches the Vercel production
   domain. If you add or change a custom domain, update `CLIENT_ORIGIN` and
   redeploy the Render service.

The current API CORS configuration accepts one frontend origin. Vercel preview
domains are not automatically allowed.

## 6. Create the first administrator

Public registration creates customer accounts only. To establish the first
administrator safely:

1. Open the production Vercel site and register your own account.
2. In Atlas **Data Explorer**, open the `resolveit` database and `users`
   collection. Find the document using your exact registered email.
3. Edit only its `role` field from `CUSTOMER` to `ADMIN`, then save.
4. Sign out and sign back in. The account should now have administrator access.
5. Use the admin interface to create agent accounts and categories as needed.

Do not run the seed script against production. It is intended for local
development only, requires a local-only `SEED_PASSWORD`, and refuses to run
when `NODE_ENV=production`.

## 7. Smoke-test the deployment

1. Open the Render `/api/health` URL and confirm `database` is `connected`.
2. Open the production Vercel URL and confirm the app loads.
3. Register a customer, sign out, then sign in again.
4. As the administrator, create a category and an agent account.
5. Create a test ticket as the customer; confirm the agent can view and update
   it, and that comments and notifications work.
6. Check browser developer tools and the Render service logs for failed API
   requests or runtime errors.

## Secrets and safety

- Never push `server/.env`, `client/.env`, Atlas connection strings, production
  JWT secrets, Resend API keys, or VAPID private keys.
- The ignore rules exclude local `.env` files, common private-key files, and
  Vercel project metadata. Check `git status` before every commit.
- The checked-in environment examples contain placeholders, not deployable
  credentials.
- Do not use local demo accounts or test credentials in production.
- Resend and Web Push are optional. If enabled later, put their credentials
  only in Render's environment settings.
