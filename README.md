# Warm Up

A calm, server-backed to-do list app with email/password accounts. Lists and items are stored in Supabase Postgres and protected with row-level security (RLS), so each account can only access its own data.

## Stack

- Next.js App Router and React
- Supabase Auth and Postgres
- Vercel deployment

## Run locally

1. Create a Supabase project.
2. In the Supabase SQL Editor, run [`supabase/migrations/20261214000000_initial_schema.sql`](supabase/migrations/20261214000000_initial_schema.sql).
3. Copy `.env.example` to `.env.local` and set the app URL (`http://localhost:3000` locally), Supabase project URL, and publishable/anon key. These are public client credentials; never put a service-role key in the app.
4. In Supabase **Authentication → URL Configuration**, set the site URL to your local app URL and allow the callback URL `http://localhost:3000/auth/callback`.
5. Install and start the app:

   ```sh
   npm install
   npm run dev
   ```

   Open `http://localhost:3000`.

By default, Supabase may require email confirmation after signup. The app handles the confirmation callback; for a quick local exercise, you can turn off email confirmations under **Authentication → Providers → Email**.

## Deploy

1. Import this repository into Vercel.
2. Add `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the Vercel project’s environment variables for Preview and Production. Set the site URL to your production domain in Production and the matching deployment URL for Preview.
3. In Supabase **Authentication → URL Configuration**, set the production Site URL and allow `https://YOUR-DOMAIN/auth/callback` (also add the Vercel preview callback URL if you use previews).
4. Deploy from Vercel, then test sign-up, confirmation/login, list and item actions, refresh, and logout on the deployed URL.
5. Test isolation with two accounts. Do not rely only on the UI: the migration’s RLS policies enforce ownership in the database.

The GitHub Actions workflow runs lint and a production build on pushes to `main` and pull requests.

## Data and access control

- `lists.user_id` associates each list with its owner.
- `items.list_id` associates each item with its list; deleting a list cascades to its items.
- RLS policies require an authenticated owner for every list operation and verify list ownership for item operations.
- Server actions check the signed-in user and database policies independently enforce access.
