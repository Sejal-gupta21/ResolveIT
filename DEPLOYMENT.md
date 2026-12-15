# ResolveIT Deployment Guide

This guide deploys the frontend and serverless API as separate Vercel projects,
with MongoDB Atlas as the database. The example values below are placeholders;
never put real credentials in this file or in Git.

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
3. Keep the connection string private. Vercel Hobby functions do not provide a
   stable outbound IP address by default, so Atlas cannot restrict access to a
   fixed Vercel IP. Before deployment, decide whether to pay for static
   outbound IPs or accept the broader Atlas network rule described in
   **Vercel-to-Atlas network access** below. Do not add `0.0.0.0/0` without
   understanding that it permits connection attempts from any internet IP.
4. In **Connect → Drivers**, copy the Node.js connection string. Replace its
   username and password with the Atlas database user's values and set the
   database path to `/resolveit`. URL-encode special characters in the
   username or password.
5. Keep this URI for the backend Vercel project's `MONGODB_URI` setting. Do
   not commit it.

This is a new production database; it does not automatically include data from
your local MongoDB instance.

## 3. Deploy the frontend to Vercel

1. In Vercel, choose **Add New → Project** and import the GitHub repository.
2. Set **Root Directory** to `client`.
3. Use the Vite framework preset, build command `npm run build`, and output
   directory `dist`. The `client/vercel.json` file provides the SPA route
   rewrite and response headers.
4. For this initial deployment, set `VITE_API_URL` to a temporary value such
   as `https://replace-after-backend-deploy.vercel.app/api`.
5. Deploy and copy the resulting production Vercel URL, for example
   `https://your-project.vercel.app`. The API will not work until the backend
   project is deployed and this value is replaced.

## 4. Deploy the backend as a separate Vercel project

1. In Vercel, choose **Add New → Project** and import the same GitHub
   repository again. Give this project a distinct name, such as
   `resolveit-api`.
2. Set **Root Directory** to `server`.
3. Select the **Other** framework preset. Set the build command to
   `npm run build`. Set **Output Directory** to `public`. The backend includes
   a small landing page there so Vercel's Other preset can complete its build;
   API requests are still handled by the serverless function.
4. Add these environment variables to the backend project, for the Production
   environment:

   | Name | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `CLIENT_ORIGIN` | Exact frontend Vercel URL from step 3, with no trailing slash |
   | `MONGODB_URI` | Atlas connection string; enter privately in Vercel |
   | `JWT_SECRET` | A new random secret of at least 32 characters |

   Do not add the Atlas URI or JWT secret to the frontend Vercel project.
5. Deploy and copy the backend project's public Vercel URL. Check
   `https://<YOUR-BACKEND-PROJECT>.vercel.app/api/health`.

The backend function reuses its MongoDB connection while a Vercel instance is
warm. Serverless instances can start and stop independently; this is suitable
for a small application but is not the same as a continuously running server.

### Vercel-to-Atlas network access

Vercel Hobby functions do not have a stable outbound IP by default. To connect
them to Atlas, choose one of these:

- Use a Vercel plan/feature that provides static outbound IPs, then allowlist
  only those IPs in Atlas.
- Use an Atlas network access rule for `0.0.0.0/0`. This allows connection
  attempts from any IP, so use a unique strong database password and a database
  user restricted to read/write on `resolveit`. This is a security tradeoff,
  not the recommended production configuration.

If you do not want that broader network rule and do not have static Vercel
egress, stop here and use a backend host that provides stable outbound IPs.

## 5. Connect the frontend to the backend

1. In the **frontend** Vercel project, open **Settings → Environment Variables**.
2. Set `VITE_API_URL` to the backend URL followed by `/api`, for example
   `https://resolveit-api.vercel.app/api`.
3. Apply it to the **Production** environment and trigger a new production
   deployment.
4. Confirm the backend's `CLIENT_ORIGIN` exactly matches the frontend's
   production URL. Update it if you change the frontend domain, then redeploy
   the backend.

The API CORS configuration accepts one frontend origin. Vercel preview domains
are not automatically allowed.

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

1. Open the backend Vercel `/api/health` URL and confirm `database` is
   `connected`.
2. Open the production Vercel URL and confirm the app loads.
3. Register a customer, sign out, then sign in again.
4. As the administrator, create a category and an agent account.
5. Create a test ticket as the customer; confirm the agent can view and update
   it, and that comments and notifications work.
6. Check browser developer tools and the backend Vercel project's function logs
   for failed API requests or runtime errors.

## Secrets and safety

- Never push `server/.env`, `client/.env`, Atlas connection strings, production
  JWT secrets, Resend API keys, or VAPID private keys.
- The ignore rules exclude local `.env` files, common private-key files, and
  Vercel project metadata. Check `git status` before every commit.
- The checked-in environment examples contain placeholders, not deployable
  credentials.
- Do not use local demo accounts or test credentials in production.
- Resend and Web Push are optional. If enabled later, put their credentials
  only in the backend Vercel project's environment settings.
