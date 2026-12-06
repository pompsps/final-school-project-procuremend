# Setup (website code added on top of your project)

1. `npm install`
2. Make sure `.env.local` has `DATABASE_URL` (Supabase transaction pooler string).
3. `npx drizzle-kit push`   (creates the tables from `src/db/schema.ts`)
4. `npm run dev`  ->  http://localhost:3000

Optional: add `AUTH_SECRET=<random string>` to `.env.local` to sign login cookies with your own secret.
Tailwind: the code uses standard Tailwind v4 (`@import "tailwindcss"` + `@theme`), so it works on 4.3.3 and 4.3.5.
