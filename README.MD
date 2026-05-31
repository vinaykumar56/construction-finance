# SiteLedger

Web app to track construction project finances in **INR** — budget, spending, vendor agreements, payments, and work progress. Built for a **solo user** (no login).

## Features

- **Projects** — total budget, spent (sum of payments), remaining, status, dates
- **Vendors** — reusable directory; assign to projects with agreed cost
- **Per-vendor tracking** — payments, purchased items (qty × unit cost), amount owed, work completed vs total, start/finish dates
- **Project spent** — vendor payments + all item costs combined
- **Alerts** — over-budget and vendor commitments exceeding project budget

## Tech stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS
- Prisma 7 + **PostgreSQL**

## Getting started

### 1. Start PostgreSQL

### 1. Start PostgreSQL

```bash
docker compose up -d
```

The app uses **host port 5433** (not 5432) so it does not clash with a local Windows PostgreSQL install that may already use 5432.

### 2. Install and migrate

```bash
cd construction-finance
npm install
cp .env.example .env   # if you don't have .env yet
npm run db:migrate
npm run db:seed        # optional demo data
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Database

Connection string in `.env`:

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/siteledger?schema=public"
```

Browse data:

```bash
npm run db:studio
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run db:migrate` | Apply Prisma migrations |
| `npm run db:seed` | Load sample project data |
| `npm run db:studio` | Open Prisma Studio |

## Project structure

```
src/
  app/           # Pages and server actions
  components/    # UI components
  lib/           # Prisma client, finance calculations, formatting
  generated/     # Prisma client (generated)
prisma/
  schema.prisma
  seed.ts
docker-compose.yml
```

## Currency

All amounts are stored as numbers and displayed in **Indian Rupees (INR)** using `en-IN` locale formatting.