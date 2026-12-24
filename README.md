# Warm Up

A calm, server-backed to-do list app with email and social sign-in. Lists and items are stored in Supabase Postgres and protected with row-level security (RLS), so accounts can access their own lists and lists explicitly shared with them.

## Stack

- Next.js App Router and React
- Supabase Auth and Postgres
- Vercel and Netlify deployments

## Run locally

1. Create a Supabase project.
2. In the Supabase SQL Editor, run the migrations in order: [`20261214000000_initial_schema.sql`](supabase/migrations/20261214000000_initial_schema.sql), then [`20261224000000_todo_features.sql`](supabase/migrations/20261224000000_todo_features.sql).
3. Copy `.env.example` to `.env.local` and set the app URL (`http://localhost:3000` locally), Supabase project URL, and publishable/anon key. These are public client credentials; never put a service-role key in the app.
4. In Supabase **Authentication → URL Configuration**, set the site URL to your local app URL and allow the callback URL `http://localhost:3000/auth/callback`.
5. To enable social sign-in, configure the Google and/or GitHub provider in Supabase **Authentication → Providers** and add its provider callback URL to the provider's OAuth app. Password reset uses Supabase email delivery and the same app callback route.
6. Install and start the app:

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
3. In both providers' Production environment variables, set `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Set `NEXT_PUBLIC_SITE_URL` separately for each provider to that deployment's public origin (for example, the Vercel domain in Vercel and the `netlify.app` domain in Netlify), not to either provider's dashboard URL. Configure corresponding Preview variables if you use preview deployments.
4. In Supabase **Authentication → URL Configuration**, set the Site URL to your preferred production origin and add both production callback URLs (`https://YOUR-VERCEL-DOMAIN/auth/callback` and `https://YOUR-NETLIFY-DOMAIN/auth/callback`) to the allowed redirect URLs. Add preview callback URLs if you use previews.
5. Deploy from the production branch on both providers and test sign-up, confirmation/login, list and item actions, refresh, and logout on each URL. Both providers can create production deployments from pushes to the configured branch and preview deployments for pull requests.
6. Test isolation with two accounts. Do not rely only on the UI: the migration's RLS policies enforce ownership in the database.

GitHub Actions runs tests, lint, and a production build on every push and pull request.

## Features

- Add optional due dates to items; unfinished items past their date are highlighted as overdue.
- Drag items to reorder them, or use the labeled move-up and move-down buttons with a keyboard.
- Filter each list by All, Open, or Done, and clear completed items.
- Share a list with an email address belonging to an existing account. Collaborators can edit its items; only the owner can rename, delete, or share it.
- Toggle dark mode; the choice is saved in this browser.
- Sign in with email/password, Google, or GitHub, and request a password reset by email.
- Interactive controls have labels and focus styles for keyboard and screen-reader access.

Automated unit tests run alongside lint and the production build on every push and pull request. Run them locally with `npm test`.

## Data and access control

- `lists.user_id` associates each list with its owner.
- `items.list_id` associates each item with its list; deleting a list cascades to its items.
- `list_members` stores explicit shares; its RLS policies and the list/item policies restrict access to owners and invited accounts.
- List deletion remains owner-only; shared users can read the list and collaborate on its items.
- Server actions check the signed-in user and database policies independently enforce access.
