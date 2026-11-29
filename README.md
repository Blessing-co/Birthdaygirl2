# PromoFinder

Compare promotions from online stores in Ghana, then buy at the seller.

## How it is built

    Browser  ->  Next.js pages (server)  ->  Supabase (saved prices)
                        |
                        +-> store websites (refresh in the background)

| Folder | What lives there |
|---|---|
| `app/` | Pages: home, catalogue, product, compare, saved, how-it-works, admin |
| `components/` | Reusable UI |
| `lib/` | Parsing, grouping and shared rules (tested) |
| `lib/server/` | Database, admin checks. Never sent to the browser |
| `supabase/migrations/` | The database, as SQL |
| `tests/` | Automated tests, run by GitHub Actions |

If the database or a store is down, the site keeps working: it shows saved prices
(kept up to 7 days for a store that is down) or collects live.

## Run it

    npm install
    cp .env.example .env.local   # optional: works without a database
    npm run dev
    npm test

## Set up the database (Vercel > Settings > Environment Variables)

- `SUPABASE_URL`: your project URL
- `SUPABASE_PUBLISHABLE_KEY`: the publishable key
- `SUPABASE_SECRET_KEY`: a secret key. Server only. Never commit it or share it
- `CRON_SECRET`: a long random string, for the daily refresh

Redeploy after adding them.

## Make yourself admin

1. Supabase > Authentication > Users > Add user (use a strong password).
2. In the SQL editor: `insert into pf_admins select id from auth.users where email = 'you@example.com';`
3. Open `/admin`.

## Limits

- Search works within one product type.
- Saved and compare lists stay on one device.
- Some stores block automated requests. Check each store's terms before collecting from it.
