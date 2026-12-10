# AquaLedger — Water Supply Management System

Next.js App Router application for water-can delivery businesses. Deployed on **Vercel** with **MongoDB Atlas** as the primary database.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Auth.js (credentials, HTTP-only cookies, bcrypt)
- MongoDB Atlas + Mongoose (Decimal128 money, transactions, indexes)
- Server Actions + REST Route Handlers
- Recharts, React Hook Form patterns, Zod validation

## Features

- Multi-tenant business + admin registration
- Customers with per-customer selling prices and opening balances
- Deliveries that create sales revenue and update inventory
- Payments that reduce outstanding balance / create advances (credit)
- Customer ledger that reconciles debit/credit/balance
- Expenses tracked separately from sales
- Inventory + inventory transactions
- Dashboard profit = sales revenue − COGS − expenses (not cash collections)

## Local setup

1. Copy environment file:

```bash
cp .env.example .env.local
```

2. Set `MONGODB_URI`, `AUTH_SECRET`, `AUTH_URL`, and `NEXT_PUBLIC_APP_URL`.

3. Install and run:

```bash
npm install
npm run dev
```

4. Seed the single admin account (registration is disabled):

```bash
npm run seed:admin
```

Default login: `admin@aqualledger.com` / `Admin@123`

5. Open [http://localhost:3000/login](http://localhost:3000/login).

## Production

See [VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md) for Atlas + Vercel setup.

Health check: `GET /api/health`
