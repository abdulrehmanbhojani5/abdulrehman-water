# Vercel + MongoDB Atlas Deployment Guide

This guide deploys **AquaLedger** (Water Supply Management System) to Vercel with MongoDB Atlas as the primary database.

## 1. Create a MongoDB Atlas account

1. Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. Sign up or sign in.
3. Choose the free **M0** tier (or a paid tier for production scale).

## 2. Create a MongoDB cluster

1. Click **Build a Database**.
2. Select a cloud provider and region close to your Vercel deployment region.
3. Create the cluster and wait until it is ready.
4. Prefer a **replica set** deployment so multi-document transactions are supported.

## 3. Create a database user

1. Open **Database Access**.
2. Click **Add New Database User**.
3. Choose **Password** authentication.
4. Create a strong username and password.
5. Grant **Atlas Admin** (or at least read/write on your application database).
6. Save the credentials securely — you will use them in `MONGODB_URI`.

## 4. Configure network access securely

1. Open **Network Access**.
2. Click **Add IP Address**.
3. For Vercel serverless functions, add `0.0.0.0/0` (allow access from anywhere) **or** configure more restrictive Atlas options if your plan supports them.
4. Confirm the entry is active.

> Note: Vercel serverless IPs are dynamic, so Atlas commonly uses `0.0.0.0/0` with a strong DB user password.

## 5. Get the MongoDB connection string

1. Open **Database** → **Connect** → **Drivers**.
2. Copy the SRV connection string, for example:

```text
mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
```

3. Replace `<username>` and `<password>` with your database user credentials.
4. Add a database name before the query string, e.g.:

```text
mongodb+srv://user:pass@cluster.mongodb.net/aqualledger?retryWrites=true&w=majority
```

5. URL-encode special characters in the password if needed.

## 6. Configure environment variables in Vercel

In your Vercel project → **Settings** → **Environment Variables**, add:

| Name | Value | Notes |
|------|--------|--------|
| `MONGODB_URI` | Atlas SRV URI | **Server only** — never prefix with `NEXT_PUBLIC_` |
| `AUTH_SECRET` | Long random string | Generate with `openssl rand -base64 32` |
| `AUTH_URL` | `https://your-domain.vercel.app` | Production app URL |
| `NEXT_PUBLIC_APP_URL` | Same as `AUTH_URL` | Public site URL |

Apply these to **Production**, **Preview**, and **Development** as needed.

## 7. Connect GitHub to Vercel

1. Push this repository to GitHub.
2. Go to [https://vercel.com](https://vercel.com) and sign in.
3. Click **Add New…** → **Project**.
4. Import the GitHub repository.
5. Framework preset should detect **Next.js**.
6. Confirm root directory is the app root.
7. Ensure the environment variables from step 6 are set.

## 8. Deploy the Next.js application

1. Click **Deploy**.
2. Wait for the build to finish.
3. Open the generated `*.vercel.app` URL.
4. Confirm the landing page loads.

Locally you can also verify:

```bash
npm install
npm run build
```

## 9. Create the initial admin account

Public registration is disabled. Create the single admin locally against Atlas:

1. Set `MONGODB_URI` (and optional `ADMIN_EMAIL` / `ADMIN_PASSWORD`) in `.env.local`.
2. Run:

```bash
npm run seed:admin
```

Default login (unless you override env vars):

- Email: `admin@aqualledger.com`
- Password: `Admin@123`

3. Open `/login` on your deployed URL and sign in.
4. Change the password later by re-running `npm run seed:admin` with a new `ADMIN_PASSWORD`.

## 10. Configure a custom domain

1. In Vercel → Project → **Settings** → **Domains**.
2. Add your domain (e.g. `app.yourbusiness.com`).
3. Follow DNS instructions (A/CNAME records).
4. Update `AUTH_URL` and `NEXT_PUBLIC_APP_URL` to the custom domain.
5. Redeploy so Auth.js picks up the new URL.

## 11. Troubleshooting MongoDB connection errors

### `MongooseServerSelectionError` / timed out

- Confirm Network Access allows your client (`0.0.0.0/0` for Vercel).
- Confirm username/password are correct and URL-encoded.
- Confirm the cluster is not paused.

### `Authentication failed`

- Recreate the database user password.
- Ensure the auth DB is correct (usually `admin` for Atlas SRV strings).

### `Missing MONGODB_URI`

- Set `MONGODB_URI` in Vercel Environment Variables.
- Redeploy after changing env vars.

### Transactions failing

- Use a replica set (Atlas clusters are replica sets by default).
- Standalone local MongoDB without a replica set does not support multi-document transactions.

### Cold starts / too many connections

- This app reuses connections via `src/lib/mongodb.ts` global cache.
- Prefer Atlas connection pooling defaults; avoid creating a new client per request.

### Auth redirect loops

- Ensure `AUTH_SECRET` and `AUTH_URL` match the deployed URL.
- Clear cookies and try again.

## Architecture reminders

- Primary business database: **MongoDB Atlas only**
- Hosting: **Vercel serverless** (Next.js App Router + Route Handlers)
- No Express permanent server, Docker, or local persistent storage required
- Uploaded files (if added later) should use external object storage (e.g. S3 / Vercel Blob)
