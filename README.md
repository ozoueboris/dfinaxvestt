# DFINAXVEST V7 — Internal demo ledger and Cloudflare deployment package

This is a Next.js + TypeScript + PostgreSQL application scaffold with a real server-side API, database-backed accounts, hashed passwords, signed HTTP-only sessions, customer/admin roles, loan enquiry workflow, customer status controls, and read-only illustrative transaction records.

## 1. Requirements
- Node.js 20+
- PostgreSQL 14+
- npm

## 2. Setup
```bash
npm install
cp .env.example .env
```
Set `DATABASE_URL` to your PostgreSQL database. Set `AUTH_SECRET` to a unique random value of at least 32 characters. Do not commit `.env`.

## 3. Database
```bash
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
```

## 4. Run
```bash
npm run dev
```
Open http://localhost:3000.

## Demo credentials
- Administrator: `admin@dfinaxvest.demo` / `AdminDemo2026!`
- Customer: `customer@dfinaxvest.demo` / `CustomerDemo2026!`

Change or remove seeded credentials before any shared deployment.

## Current implementation
- Responsive public landing page and branded charcoal/orange/gold/ivory UI
- Registration with Zod validation and bcrypt password hashing
- Login/logout using signed JWT in HttpOnly, SameSite cookie
- Database-backed customer profiles and account references
- Role-protected customer/admin dashboard
- Customer loan enquiry submission and tracking
- Admin customer activation/suspension
- Admin loan status review
- Internal simulated ledger transfers between active demo users, with email OTP, final authorization, unique references, timestamps and paired debit/credit records
- Downloadable plain-text transaction receipts clearly marked as demo records
- Audit events for OTP issuance and transfer authorization
- PostgreSQL schema and seed script

## Important security and regulatory boundary
This software is a development prototype, not a bank and not a production-ready financial service. It does not create real deposit accounts, hold funds, process payments, execute transfers, issue cards, make lending decisions or connect to banking rails. Do not show demo balances as real funds and do not collect real identity documents, card data or sensitive banking information.

Before any real-world financial use, obtain appropriate licensing and regulated banking/payment partners, and commission qualified security and compliance reviews. Add MFA, email verification, password reset, CSRF protections appropriate to the deployment, rate limiting, bot protection, security headers/CSP, encrypted sensitive fields, consent and privacy flows, KYC/AML integrations, immutable audit controls, operational monitoring, backups, incident response, accessibility testing, penetration testing, and independent legal/regulatory review. Admin account provisioning should be restricted to a secure invitation process; never expose public admin registration.

## API routes
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/me`
- `POST /api/loans` (customer)
- `GET /api/loans` (customer's own; admin all)
- `GET/PATCH /api/admin/users` (admin)
- `PATCH /api/admin/loans` (admin)
- `GET /api/transactions` (customer's own; admin all)
- `POST /api/transfers` (creates a pending internal demo transfer and emails an OTP)
- `POST /api/transfers/verify` (verifies OTP and atomically records simulated debit/credit entries)
- `GET /api/transactions/receipt?reference=...` (downloads a plain-text receipt for a completed demo record)

These transfer endpoints operate only on illustrative internal ledger entries. They do not connect to PPF Banka, another bank, a card network, or payment rails and do not move real money.

## Five-language interface
The interface now supports English, French, Spanish, German and Italian. Use the language selector in the public navigation, account forms or dashboard. The selected language is saved in the browser for subsequent visits. EUR remains the display currency.

## Important deployment and compliance boundary
This repository is an application prototype, not a licensed bank or a production-ready financial institution. Do not collect real customer identity documents, card data, passwords for external accounts, deposits or funds with this build. Before any public financial use, obtain qualified legal/regulatory advice for every target jurisdiction and commission an independent security review. Add and verify MFA, email verification, password recovery, CSRF protection, rate limiting, security headers/CSP, robust audit logging, monitoring, backup/restore, incident response, KYC/AML controls and appropriate payment/banking-provider integrations. Do not advertise deposits, transfers, balances or credit as real services until they are legally authorized and technically integrated.


## DFINAXVEST brand and contact details
- Website / canonical domain: https://dfinaxvest.com
- Email: info@dfinaxvest.com
- WhatsApp: +420 704 894 676 (https://wa.me/420704894676)
- Address supplied for display: Evropská 2690/17, P.O. Box 17, 160 41 Prague 6, Czech Republic

The public homepage footer displays these details in all five supported interface languages. The requested production domain is `https://dfinaxvest.com`. The domain has not been connected or verified from this source package; confirm it is active in your Cloudflare account, then attach it to the deployed Worker and verify DNS/TLS before expecting the site to resolve publicly.

## Visual identity refresh and supplied imagery
The public homepage has been redesigned around the supplied DFINAXVEST visual references: charcoal/black, vivid orange, warm gold and ivory. It now includes a responsive hero, refined navigation, service cards, brand-experience gallery, image-led about section and updated footer. All nine uploaded image files are included in `public/images/` and displayed in the gallery/hero. The assets are visual concept/mockup imagery and must not be represented as evidence of an operating bank branch, issued cards, payment network or live banking service.

The project remains a software prototype only. Keep the prototype disclosure visible and do not collect real financial credentials, identity documents, card data or deposits.


## V6 update — transaction controls and Cloudflare deployment preparation

- Added transaction lifecycle metadata fields for provider references, authorization timestamps and receipt identifiers, plus an `AUTHORIZED` status. These are schema foundations, not a live transfer system.
- Added documentation for transaction-specific OTP, final authorization, provider execution, receipts, reconciliation and security acceptance criteria in `docs/TRANSACTION_SECURITY_AND_RECONCILIATION.md`.
- Added PPF Banka public-fact and relationship disclosure in `docs/PPF_BANKA_DISCLOSURE.md`. The bank's own published materials identify PPF banka a.s., IČO 47116129, its registered office, and ČNB supervision. No evidence was provided that PPF Banka has licensed, sponsored or contracted with DFINAXVEST; the site explicitly avoids making that claim.
- Added Cloudflare Workers/OpenNext deployment configuration and instructions in `docs/CLOUDFLARE_DEPLOYMENT.md`.

**Not production-ready:** No OTP delivery service, payment-provider API, settlement account, webhook integration, PDF receipt generator, or reconciliation engine is connected. No real transfers, deposits, withdrawals or card operations can be performed. The schema change requires a reviewed database migration. The Cloudflare configuration is a deployment starting point and still requires Hyperdrive, Prisma runtime compatibility checks, secrets, and a custom domain you control.


## V7 — functional internal demo transfer workflow

- Added transaction OTP persistence with a 10-minute expiry, five-attempt ceiling, one-time consumption and salted/hash-based code verification using `OTP_SECRET` (or `AUTH_SECRET` fallback).
- Added email delivery through Resend. Configure `RESEND_API_KEY` and a verified `OTP_FROM_EMAIL`; without these settings, a transfer is rejected safely and its pending records are removed.
- Added internal transfers between active demo accounts. The workflow checks the available demo ledger balance, sends OTP, requires explicit final authorization, and writes paired simulated debit/credit entries in a serializable database transaction.
- Added receipt download with unique receipt ID, transaction reference, created/authorized timestamps and a clear non-bank-record disclaimer.
- Added the requested Cloudflare custom-domain routes for `dfinaxvest.com` and `www.dfinaxvest.com`.

### Apply V7 database migration

```bash
npx prisma migrate deploy
npx prisma generate
```

Set `AUTH_SECRET`, `OTP_SECRET`, `RESEND_API_KEY`, and `OTP_FROM_EMAIL` as production secrets. Verify the Resend sender domain before testing OTP delivery. Never seed demo users in production.

### Financial and legal limitation

The transfer feature is an internal simulation using demo ledger entries only. It is not a deposit account, remittance service, e-money wallet, bank transfer, or payment execution. PPF Banka A.S. is listed only as a proposed institution subject to documentary verification; this project does not establish a partnership, license, sponsorship or API authorization. Real-money services must remain disabled until the relevant contracts, permissions, compliance approvals and provider integration are independently verified.


## Wrangler and Cloudflare deployment

Wrangler CLI is declared in `devDependencies` and is installed by `npm install`. Follow [`CLOUDFLARE_DEPLOY_NOW.md`](CLOUDFLARE_DEPLOY_NOW.md) for exact commands and Cloudflare dashboard settings. The deployment is not production-ready until the Hyperdrive ID, Prisma runtime adapter, database migrations and secrets are configured and tested.
