# TechOrbit Learning

A full-stack Next.js starter for the TechOrbit learning platform. Its responsive interface uses an aurora-and-grid visual style, glass-like panels, a guided learning flow, an interactive pointer-responsive 3D scene, and a persistent light/dark theme toggle. Each learning path has a dedicated overview, outcomes, and expandable curriculum preview. The app also includes course discovery, a searchable notes library, account registration and sign-in, a protected PDF reader, and an administrator workspace for PDF management, learner access grants, and reader analytics.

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

4. Open `http://localhost:3000`, sign in with the configured administrator credentials, and visit **Admin workspace** to upload PDFs.

SQLite is initialized automatically at `DATABASE_PATH` (default `./data/techorbit.db`); uploaded PDFs are stored outside `public/` at `PRIVATE_UPLOAD_DIR` (default `./private_uploads`). Back up both locations. Set the environment variables to absolute, durable paths in production.

## PDF access and limitations

Published free notes can be read without an account. Premium notes require a signed-in learner with a server-recorded entitlement; administrators can grant access to an existing account from the admin workspace, and the reason is retained in the audit log. File requests re-check entitlement on the server and use private, non-cacheable responses. Uploaded PDFs are limited to 20 MB and checked for PDF content before storage. Replacing a PDF retains the prior file version and preserves existing entitlements.

The reader uses the browser's built-in PDF viewer for page navigation and zoom, with a full-screen option and an overlaid account watermark. This is download deterrence, not copy protection: screenshots, screen recording and other capture remain possible. Page-level analytics are recorded when the browser requests a numbered `?page=` URL; browser PDF viewers do not expose every page-turn event consistently.

## Production notes

- Use HTTPS, a strong unique session secret, a strong administrator password, a persistent private volume, and a single application instance for the included SQLite/in-process rate limiter. For multi-instance/serverless production, replace SQLite and local file storage with a shared database and private object storage.
- Authentication includes password hashing, signed HttpOnly/SameSite cookies, origin checks, and basic per-process login throttling. Email verification, password recovery, two-factor authentication, and transactional email need a configured provider before public launch.
- Premium checkout is not enabled. Do not promise or accept payment for paid notes until a payment provider is integrated and payment confirmation is verified server-side. Admin-granted entitlements are intended for support or verified off-platform purchases.
- Review Terms, Privacy, Refund and Contact policies, file scanning, backups, retention, and payment/tax obligations before launch.

## Commands

- `npm run dev` — local development server
- `npm run build` — production build
- `npm run start` — serve production build
- `npm run typecheck` — TypeScript validation
