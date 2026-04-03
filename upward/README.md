# Upward

> Small steps. Every day.

A minimal daily growth tracker built with **Next.js 15 (App Router)**, **Tailwind CSS**, and **Supabase**.

---

## Features

| Page | What it does |
|------|-------------|
| `/dashboard` | 4 daily blocks (Body · Movement · Mind · Progress) — real-time Supabase updates |
| `/mind` | CBT thought log — auto-checks the Mind block when submitted |
| `/history` | Last 30 days, WIN / PARTIAL status, streak counter |

---

## Tech Stack

- **Next.js 15** — App Router, Server + Client Components
- **Tailwind CSS v3** — utility-first styling
- **Supabase** — auth (email/password) + Postgres database + Row-Level Security
- **TypeScript** — throughout

---

## Quick Start

### 1. Clone & install

```bash
git clone <your-repo-url> upward
cd upward
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project**
2. Note your **Project URL** and **anon public key** (Settings → API)

### 3. Run the database schema

1. In your Supabase dashboard → **SQL Editor** → **New query**
2. Paste the contents of `supabase/schema.sql`
3. Click **Run**

This creates:
- `daily_logs` — one row per user per day
- `thoughts` — CBT entries
- Row-Level Security policies on both tables

### 4. Set environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 5. Enable Email Auth in Supabase

1. Supabase dashboard → **Authentication** → **Providers**
2. Ensure **Email** is enabled
3. For development, disable "Confirm email" under **Authentication → Settings** (or handle confirmation flows)

### 6. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to `/auth/login`.

---

## File Structure

```
upward/
├── app/
│   ├── globals.css          # Tailwind directives + base styles
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Redirects to /dashboard
│   ├── auth/
│   │   ├── login/page.tsx   # Email/password login
│   │   └── signup/page.tsx  # Registration
│   ├── dashboard/page.tsx   # Daily check-in (4 blocks)
│   ├── mind/page.tsx        # CBT thought log
│   └── history/page.tsx     # 30-day history + streak
│
├── components/
│   ├── CheckboxCard.tsx     # Reusable daily block card
│   └── Nav.tsx              # Top navigation bar
│
├── lib/
│   └── supabase/
│       ├── client.ts        # Browser Supabase client
│       └── server.ts        # Server Supabase client
│
├── supabase/
│   └── schema.sql           # Database schema (run once)
│
├── middleware.ts             # Auth protection + session refresh
├── .env.local.example        # Environment variable template
└── README.md
```

---

## Database Schema

### `daily_logs`

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` | Primary key |
| `user_id` | `uuid` | FK → `auth.users` |
| `date` | `date` | One row per user per day (unique constraint) |
| `body` | `boolean` | default `false` |
| `movement` | `boolean` | default `false` |
| `mind` | `boolean` | default `false` |
| `progress` | `boolean` | default `false` |
| `created_at` | `timestamptz` | Auto-set |

### `thoughts`

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` | Primary key |
| `user_id` | `uuid` | FK → `auth.users` |
| `date` | `date` | Entry date |
| `situation` | `text` | What happened |
| `thought` | `text` | Automatic thought |
| `emotion` | `integer` | 0–100 intensity |
| `distortion` | `text` | Cognitive distortion label |
| `balanced_thought` | `text` | Reframe |
| `action` | `text` | Next step |
| `created_at` | `timestamptz` | Auto-set |

---

## Environment Variables

| Variable | Where to find it |
|----------|-----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API → anon public key |

---

## Deployment (Vercel)

```bash
npx vercel
```

Add the two environment variables in **Vercel → Settings → Environment Variables**.

---

## Design Decisions

- **One row per user per day** — enforced by a `unique(user_id, date)` constraint; the app upserts rather than blindly inserts.
- **Optimistic UI** — checkbox state updates instantly, Supabase write happens in the background.
- **Mind auto-check** — submitting a CBT thought automatically marks the Mind block complete in `daily_logs`.
- **RLS everywhere** — users can never read or write another user's data, enforced at the database level.
