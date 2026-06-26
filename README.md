# Best HT Compass

Premium hair-transplant planning and clinic-discovery app built with Next.js App Router, TypeScript, Tailwind CSS, shadcn-style UI primitives, Framer Motion, and Supabase/PostgreSQL-ready schema.

## Run locally

```bash
pnpm install
pnpm dev
```

## Google Places sync

Google data will show as not synced until a server-side API key is configured.

1. Enable Places API in Google Maps Platform.
2. Copy `.env.example` to `.env.local`.
3. Set `GOOGLE_PLACES_API_KEY`.
4. Restart the Next.js dev server.
5. Open Admin and click `Run Google sync`.

The app uses the current Places Text Search endpoint and only imports fields returned by Google Places. Pricing, surgeon quality, outcomes, and clinic recommendations still require admin verification and are not inferred from Google ratings.

## What is included

- Guest assessment flow with a clearly labeled mock/demo analysis engine
- Photo upload UI with privacy notice, quality checklist, and delete/retake controls
- Rule-based graft calculator with area-wise graft split and donor warnings
- 360° baldness planning visualization
- HT planning dashboard and report placeholders
- Clinic directory, filters, transparent matching, and 2-5 clinic comparison
- Cost estimator with add-ons, medicines, travel, and follow-up budget
- Doctor finder with verification labels instead of unsupported ranking
- Pre-op guide, post-op tracker, medication tracker, and learn module
- Admin dashboard with Google Places sync architecture placeholder
- Supabase-compatible schema in `supabase/schema.sql`

## Data and safety policy

All medical and clinic outputs are educational planning support only. Sample clinic entries are labeled as sample/sync-ready or needs verification. The app does not fabricate Google reviews, exact prices, doctor reputation, outcomes, diagnosis, final graft count, or official rankings.
