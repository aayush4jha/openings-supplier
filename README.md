# Openings Supplier — 2027 Graduate Job Intelligence

A personal, continuously running recruitment intelligence engine that discovers, verifies and ranks full-time 2027 graduate openings at MAANG, Big Tech, AI labs, HFT firms and established MNCs. All eligibility logic is deterministic; the match engine uses the candidate profile stored locally.

## Quick start

```bash
npm install
npx prisma db push          # sets up the SQLite database at prisma/dev.db
npm run db:seed             # loads the candidate profile and ~60 approved employers
npm run dev                 # http://localhost:3000
```

Trigger the first scan from the dashboard (**Run scan** button, top right) or from the shell:

```bash
npm run scan                # one-shot scan across every live-feed company
```

To run the automated 6-hourly schedule (03:00 / 09:00 / 15:00 / 21:00 IST):

```bash
npm run cron
```

Leave that process running on any always-on machine or hosting provider.

## What works today

- **Automated discovery** against public Greenhouse, Lever and Ashby job boards (Stripe, Databricks, Snowflake, Anthropic, Palantir, Two Sigma, DRW, HRT, OpenAI, Cohere, Mistral, Atlassian, Cloudflare, Airbnb).
- **Strict eligibility pipeline**: deterministic rules reject internships and experience-required roles; new-grad-only roles with no graduation year are flagged "needs verification", never "confirmed".
- **Compensation extraction** from salary ranges embedded in descriptions, with INR conversion.
- **Match scoring** using the exact 30/20/15/15/10/10 weighting specified.
- **Deduplication** by `(companyId, externalId)`, with historical change log.
- **Dashboard, Jobs, Companies, Salary, Applications, Monitoring, Profile** pages.
- **Light + dark theme**, responsive layout.

## What is scaffolded but requires production credentials

- **Workday / LinkedIn / custom-portal scraping**: the companies table marks these `manual`. Their careers URLs appear everywhere; auto-ingestion is intentionally not claimed.
- **Gmail digests**: profile holds the email; outbound sends need `RESEND_API_KEY` or a Gmail OAuth integration. Nothing is sent without one.
- **Vercel / Render deploy**: works unmodified on either; `prisma/dev.db` would move to Postgres via `DATABASE_URL`.

## Architecture

- **Next.js 15 App Router** + TypeScript + Tailwind + Recharts.
- **Prisma + SQLite** locally; swap `DATABASE_URL` for Postgres in prod.
- **Three source adapters** (`src/lib/sources/*.ts`) — all use public, documented endpoints.
- **Scanner** (`src/lib/scanner.ts`) orchestrates fetch → assess → match → upsert → history.
- **Scheduler** (`scripts/cron.ts`) with node-cron, Asia/Kolkata TZ.

Everything the spec mandates as _"never"_ (fabricated jobs, hardcoded listings, auto-apply, fake integrations) is honoured.
