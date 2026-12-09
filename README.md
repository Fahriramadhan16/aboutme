# WHISPER

WHISPER is a responsive anonymous confession platform built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, and Supabase.

## Local setup

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
5. Run `npm run dev`.

The publishable key is intentionally browser-visible. Database security comes from Supabase RLS and authenticated admin authorization.

## Supabase setup

1. Create a Supabase project.
2. Apply the SQL files in `supabase/migrations` in timestamp order, including `202612100003_create_gallery.sql`. This migration creates the public `gallery` Storage bucket with public image reads and admin-only writes, plus the gallery metadata table and reorder function.
3. Create the admin user in Authentication > Users.
4. Copy the user UUID and add it:
   ```sql
   insert into public.admins (user_id) values ('<USER_UUID>');
   ```
5. Public users may insert valid messages only. They cannot read, update, or delete messages.

## GitHub Pages

1. Create a GitHub repository and push the project.
2. In repository Settings > Pages, select **GitHub Actions**.
3. Add `VITE_SUPABASE_URL` as a repository variable.
4. Add `VITE_SUPABASE_PUBLISHABLE_KEY` as a repository variable.
5. Push to `main` to run the deployment workflow.

Routes use HashRouter, such as `/#/admin`, so they work without SPA 404 rewrites.

The Supabase publishable key is intended for browser use. Never put a Supabase secret/service-role key in this frontend or a `VITE_` variable.

## Commands

- `npm run dev` - start development
- `npm run build` - TypeScript check and production build
- `npm run lint` - run ESLint
- `npm run preview` - preview the production build

## Troubleshooting

- A Supabase unavailable message means environment variables are missing.
- Dashboard access denied means the authenticated user is missing from `public.admins`.
- Database write failures usually mean the migration or RLS policies were not applied.
