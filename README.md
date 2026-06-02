# TrekSplit

TrekSplit is an open-source, production-oriented group expense manager for trips, treks, vacations, and events. It supports Supabase Auth, realtime collaboration, robust split modes, debt simplification, receipt OCR, reports, PWA installability, and Vercel deployment.

## Features

- Email/password, Google OAuth, and guest mode
- Trip CRUD with banner images, dates, location, and share-link invitations
- Owner, admin, and member roles
- Expense tracking with receipt image support, categories, tags, search-ready data, and multi-currency fields
- Equal, percentage, custom amount, and shares/weight splits
- Settlement simplification to minimize transactions
- Dashboard summaries for total expenses, contribution, owed, receivable, recent activity, and settlements
- CSV and JSON report API, with client PDF helper
- Supabase Realtime hooks for expenses, members, and settlements
- Mobile-first responsive UI, dark mode tokens, PWA manifest, loading skeleton primitives, and toast notifications
- Supabase Row Level Security, Zod validation, and API rate limiting
- Unit and E2E test setup with Vitest and Playwright
- GitHub Actions CI

## Tech Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, shadcn/ui-style components, Supabase PostgreSQL/Auth/Realtime, React Hook Form, Zod, Zustand, Vitest, Playwright, and Vercel.

## Getting Started

```bash
cd treksplit
npm install
cp .env.example .env.local
npm run dev
```

Create a Supabase project, copy the values into `.env.local`, and run the migration in `supabase/migrations/0001_initial_schema.sql`.

```bash
supabase db push
```

Enable Google OAuth in Supabase Auth if you want Google login. Set the redirect URL to:

```text
http://localhost:3000/dashboard
```

## Environment

```text
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
EXCHANGE_RATE_API_KEY=
NEXT_PUBLIC_DEFAULT_CURRENCY=INR
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=120
```

## Database

The migration creates:

- `profiles`
- `trips`
- `trip_members`
- `expenses`
- `expense_participants`
- `settlements`
- `invitations`
- `activity_log`

It also enables RLS policies for trip membership, admin management, invitation control, settlement updates, and realtime publication.

## Settlement Algorithm

`src/lib/settlements.ts` calculates each member's net balance and then pairs largest debtors with largest creditors. This produces the fewest practical settlement transfers for the final balances.

Example:

```text
A owes B INR 500
A owes C INR 300
C owes B INR 300

Result: A pays B INR 800
```

## Reports

- `GET /api/trips/:tripId/reports` returns JSON summary data.
- `GET /api/trips/:tripId/reports?format=csv` returns CSV.
- `src/lib/reports.ts` contains a PDF builder for client-side download flows.

## Vercel Deployment

1. Push the repository to GitHub.
2. Import it in Vercel.
3. Add the environment variables from `.env.example`.
4. Set Supabase Auth redirect URLs to your Vercel domain.
5. Deploy.

The app is PWA-ready through `next-pwa` and includes a manifest and installable icon.

## Testing

```bash
npm run typecheck
npm run test
npm run test:e2e
```

## License

MIT
