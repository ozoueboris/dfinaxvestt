# Cloudflare deployment — DFINAXVEST V7

## Important

This project uses Next.js server routes and PostgreSQL/Prisma; it is **not** a static Pages export. Deploy it to Cloudflare Workers using the Next.js OpenNext adapter. Cloudflare's current documentation recommends evaluating `vinext` for new projects; OpenNext is the documented compatibility route for an existing Next.js application.

For step-by-step instructions for local Wrangler deployment and Git-connected Cloudflare Builds, see [`../CLOUDFLARE_DEPLOY_NOW.md`](../CLOUDFLARE_DEPLOY_NOW.md).

## Prerequisites

- Cloudflare account and a domain added to Cloudflare DNS.
- Node.js 20+ and npm.
- PostgreSQL database reachable through Cloudflare Hyperdrive.
- A production secrets and monitoring plan.

## Configure

1. Install dependencies: `npm install`.
2. Create a Hyperdrive configuration in the Cloudflare dashboard targeting the production PostgreSQL database.
3. Replace `REPLACE_WITH_CLOUDFLARE_HYPERDRIVE_ID` in `wrangler.jsonc` with the Hyperdrive ID.
4. Configure the Prisma connection to use the Hyperdrive connection string as required by the selected Prisma/Workers runtime adapter. The current local `DATABASE_URL` example is for local development and is not a production Hyperdrive configuration.
5. Add `AUTH_SECRET`, `OTP_SECRET`, `RESEND_API_KEY`, and `OTP_FROM_EMAIL` using `npx wrangler secret put NAME`. Set database connection variables using Cloudflare secrets/bindings; do not commit `.env`.
6. Run and validate database migrations using a controlled migration job against the production database. Do not run development migrations automatically on every Worker deployment.
7. Test locally with `npm run cf:preview`.
8. Deploy with `npm run cf:deploy`.
9. In Cloudflare, attach the intended custom domain to the Worker and verify DNS/TLS. The configured custom domains are `dfinaxvest.com` and `www.dfinaxvest.com`; verify that both are present in your Cloudflare account and attached to this Worker.

## Pre-launch checks

- The current Prisma/PostgreSQL configuration may require a compatible Prisma driver adapter and Cloudflare Hyperdrive setup. Confirm runtime compatibility and test database queries in a deployed preview.
- The only transfer feature is a simulated internal demo ledger workflow. No payment provider or banking rail is integrated; no real funds move.
- Confirm all demo credentials are removed/rotated; change seeded administrator credentials and do not run the demo seed in production.
- Verify `AUTH_SECRET`, database credentials, email/SMS provider secrets, CSP, rate limits, backups, monitoring, and incident response.
- Confirm all institution branding and partnership statements are contractually authorized. PPF Banka must not be represented as a DFINAXVEST partner or licensor until the signed agreement and permissions are verified.

Official guide: https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/

## Domain attachment

The Worker configuration declares custom domains `dfinaxvest.com` and `www.dfinaxvest.com`. The domain must already be active in the same Cloudflare account, and the Worker must be deployed before Cloudflare can provision and validate the custom-domain route. This archive cannot change your Cloudflare account, DNS zone, billing, or registrar settings.

## Database migration notes

For a **new empty database**, run `npx prisma migrate deploy` to apply the included initial schema and OTP migration. If you already deployed the V6 schema with `prisma db push` or an earlier manually-created schema, do not apply the initial migration blindly: first baseline the existing database by marking `20261221180000_init` as applied with `npx prisma migrate resolve --applied 20261221180000_init`, then run `npx prisma migrate deploy` to add the OTP table. Back up the database and verify its schema before baselining.

## Runtime verification caveat

The archive contains the OpenNext/Workers configuration and Hyperdrive binding placeholder, but the current Prisma client module is still the standard Node PostgreSQL client. A Cloudflare deployment must complete and verify the Prisma driver/Hyperdrive runtime adapter wiring for this specific OpenNext version before production traffic is enabled. A successful ZIP build or Worker upload alone is not proof that database-backed routes work in the deployed Worker.
