# TechOrbit Learning

A Next.js App Router learning platform for TechOrbit. It includes a responsive dark/light design system, a CSS-first hero with a lazily loaded React Three Fiber accent, course and notes discovery, course progress, learner accounts, protected PDF access, and an administrator workspace for notes and access grants.

## Project and data plan

```text
app/                    App Router pages and server-verified API routes
  api/                  Auth, private notes, progress, and admin endpoints
  courses/              Searchable catalogue and course detail pages
  notes/                 Searchable notes library and protected reader
  dashboard/             Learner progress and library
components/             Shared UI and client-only interactions
lib/                    SQLite demo data, authentication, and access helpers
supabase/schema.sql      PostgreSQL schema and initial row-level security
data/                    Local SQLite database (not the production data store)
private_uploads/         Private PDF files, outside public/
```

The normalized production model in `supabase/schema.sql` uses Supabase Auth IDs in `profiles` and relates courses → modules → lessons, notes → versions, plans → memberships, orders → items → payments, entitlements, coupons, learning progress, analytics events, and the admin audit log. Monetary values are integer cents; payment and entitlement writes are intended to be server-only. Configure a private Supabase Storage bucket for PDFs and issue short-lived signed URLs only after server-side entitlement checks.

The runnable local demo currently uses SQLite for its existing authentication and private-PDF features, and seeds the course/module/lesson catalogue into SQLite on first course-progress access. The SQL file describes the PostgreSQL/Supabase target; it does not switch the local runtime to Supabase by itself. Configure the Supabase project and authenticated server adapter before using it as production storage.

## Requirements

- Node.js 20.9 or later
- npm

## Run locally

1. Copy `.env.example` to `.env.local`.
2. Set `SESSION_SECRET` to a unique random value of at least 32 characters. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` for the first administrator account.
3. Install packages and start Next.js:

   ```sh
   npm install
   npm run dev
   ```

4. Open `http://localhost:3000`, create a learner account, or sign in with the configured administrator credentials and visit **Admin workspace** to upload PDFs.

SQLite is initialized automatically at `DATABASE_PATH` (default `./data/techorbit.db`); uploaded PDFs are stored outside `public/` at `PRIVATE_UPLOAD_DIR` (default `./private_uploads`). Back up both locations. Set the environment variables to absolute, durable paths in production.

## PDF access and limitations

Published free notes can be read without an account. Premium notes require a signed-in learner with a server-recorded entitlement; administrators can grant access to an existing account from the admin workspace, and the reason is retained in the audit log. File requests re-check entitlement on the server and use private, non-cacheable responses. Uploaded PDFs are limited to 20 MB and checked for PDF content before storage. Replacing a PDF retains the prior file version and preserves existing entitlements.

The reader uses the browser's built-in PDF viewer for page navigation and zoom, with a full-screen option and an overlaid account watermark. This is download deterrence, not copy protection: screenshots, screen recording and other capture remain possible. Page-level analytics are recorded when the browser requests a numbered `?page=` URL; browser PDF viewers do not expose every page-turn event consistently.

## Production notes

- Use HTTPS, a strong unique session secret, a strong administrator password, a persistent private volume, and a single application instance for the included SQLite/in-process rate limiter. For multi-instance/serverless production, replace SQLite and local file storage with a shared database and private object storage.
- Authentication includes password hashing, signed HttpOnly/SameSite cookies, origin checks, and basic per-process login throttling. Email verification, password recovery, two-factor authentication, and transactional email need a configured provider before public launch.
- Paid checkout is disabled. The cart is a browser-side preview with automatic bundle discount calculation; it does not create an order or accept payment. Do not promise or accept payment until a provider is integrated and orders, coupons, tax, webhook signatures, and idempotency are verified server-side.
- The home page deliberately does not show fabricated testimonials. Add testimonials only after collecting and verifying learner consent.
- Review Terms, Privacy, Refund and Contact policies, file scanning, backups, retention, and payment/tax obligations before launch.

## Commands

- `npm run dev` — local development server
- `npm run build` — production build
- `npm run start` — serve production build
- `npm run typecheck` — TypeScript validation
