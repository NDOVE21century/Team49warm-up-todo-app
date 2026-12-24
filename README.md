# Warm Up

A calm, server-backed to-do list app with email/password accounts. Lists and items are stored in Supabase Postgres and protected with row-level security (RLS), so each account can only access its own data.

## Stack

- Next.js App Router and React
- Supabase Auth and Postgres
- Vercel and Netlify deployments

## Run locally

1. Create a Supabase project.
2. In the Supabase SQL Editor, run [`supabase/migrations/20261214000000_initial_schema.sql`](supabase/migrations/20261214000000_initial_schema.sql).
3. Copy `.env.example` to `.env.local` and set the app URL (`http://localhost:3000` locally), Supabase project URL, and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. This is a public client credential; never put a service-role key in the app.
4. In Supabase **Authentication → URL Configuration**, set the site URL to your local app URL and allow the callback URL `http://localhost:3000/auth/callback`.
5. Install and start the app:

   ```sh
   npm install
   npm run dev
   ```

   Open `http://localhost:3000`.

By default, Supabase may require email confirmation after signup. The app handles the confirmation callback; for a quick local exercise, you can turn off email confirmations under **Authentication → Providers → Email**.

## Deploy to production

This app requires a Next.js server for authentication, server actions, and Supabase access. GitHub Pages is not compatible with this app and cannot serve it as a static site. The repository can deploy independently to both Vercel and Netlify from the same production branch.

1. Connect this repository to a Vercel project and a Netlify site. Set each provider's production branch to `main` (or the branch you use for production) and the base/root directory to the repository root.
2. Keep Vercel's framework preset as **Next.js**. In Netlify, use its Next.js framework/runtime detection, set the build command to `npm run build`, and leave the publish directory unset; do not configure a static export.
3. In both providers' Production environment variables, set `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Set `NEXT_PUBLIC_SITE_URL` separately for each provider to that deployment's public origin (for example, the Vercel domain in Vercel and the `netlify.app` domain in Netlify), not to either provider's dashboard URL. Configure corresponding Preview variables if you use preview deployments.
4. In Supabase **Authentication → URL Configuration**, set the Site URL to your preferred production origin and add both production callback URLs (`https://YOUR-VERCEL-DOMAIN/auth/callback` and `https://YOUR-NETLIFY-DOMAIN/auth/callback`) to the allowed redirect URLs. Add preview callback URLs if you use previews.
5. Deploy from the production branch on both providers and test sign-up, confirmation/login, list and item actions, refresh, and logout on each URL. Both providers can create production deployments from pushes to the configured branch and preview deployments for pull requests.
6. Test isolation with two accounts. Do not rely only on the UI: the migration's RLS policies enforce ownership in the database.

GitHub Actions runs lint and a production build on pushes to `main` and pull requests.

## Data and access control

- `lists.user_id` associates each list with its owner.
- `items.list_id` associates each item with its list; deleting a list cascades to its items.
- RLS policies require an authenticated owner for every list operation and verify list ownership for item operations.
- Server actions check the signed-in user and database policies independently enforce access.
