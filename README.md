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

## Deploy to production

This app requires a Next.js server for authentication, server actions, and Supabase access. Deploy it to Vercel (or another Next.js server host); GitHub Pages is not compatible with this app and cannot serve it as a static site.

1. Import this repository into Vercel, or connect the repository to your existing Vercel project. Keep the framework preset as **Next.js** and the root directory at the repository root.
2. In Vercel **Settings → Environment Variables**, set `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY` for Production and Preview. Set `NEXT_PUBLIC_SITE_URL` to the app's public origin (for example, `https://your-app.vercel.app`), not to the Vercel dashboard URL. Use the matching deployment origin for Preview.
3. In Supabase **Authentication → URL Configuration**, set the Site URL to the production app origin and add `https://your-app.vercel.app/auth/callback` to the allowed redirect URLs. Add the appropriate preview callback URL if you use Vercel previews.
4. Deploy from Vercel and test sign-up, confirmation/login, list and item actions, refresh, and logout on the deployed URL. Vercel can automatically create Production deployments from pushes to the configured production branch and Preview deployments for pull requests.
5. Test isolation with two accounts. Do not rely only on the UI: the migration's RLS policies enforce ownership in the database.

GitHub Actions runs lint and a production build on pushes to `main` and pull requests.

## Data and access control

- `lists.user_id` associates each list with its owner.
- `items.list_id` associates each item with its list; deleting a list cascades to its items.
- RLS policies require an authenticated owner for every list operation and verify list ownership for item operations.
- Server actions check the signed-in user and database policies independently enforce access.
