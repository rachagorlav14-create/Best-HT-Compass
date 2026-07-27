# HT Compass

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

## Local application database

The app now has a local JSON data store for development:

```text
data/ht-compass-db.json
```

It is created automatically by the API layer and stores:

- clinic directory records
- doctor directory records
- Google Places imports
- manual/CSV import logs

The current APIs are:

- `GET /api/clinics` with filters for country, city, procedure, budget, query, and verified-only
- `GET /api/doctors` with query search
- `POST /api/admin/import/clinics` for CSV or JSON clinic imports
- `POST /api/google-places/sync` for Places API sync, with optional local persistence

For production, migrate the same entities to the Supabase schema in `supabase/schema.sql`.

## Admin CSV import

Open Admin and use the Clinic CSV importer. Supported columns:

```csv
name,brand,city,state,country,procedures,price_low,price_high,package_low,package_high,consultation_fee,notes
```

Use `|` between multiple procedures, for example `FUE|DHI|PRP/GFC`.

Manual entries should include source notes from clinic websites, calls, invoices, or admin review. Keep unverified records labeled as needs verification until source checks are complete.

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
- Admin dashboard with Google Places sync, optional local persistence, and CSV imports
- Local JSON backend for clinic/doctor search and admin imports
- Supabase-compatible schema in `supabase/schema.sql`

## Data and safety policy

All medical and clinic outputs are educational planning support only. Sample clinic entries are labeled as sample/sync-ready or needs verification. The app does not fabricate Google reviews, exact prices, doctor reputation, outcomes, diagnosis, final graft count, or official rankings.
