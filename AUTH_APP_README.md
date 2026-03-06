# React + Node + Supabase Auth App

This folder contains a simple full‑stack authentication example using:

- **Frontend**: React
- **Backend**: Node.js + Express
- **Database**: Supabase (Postgres) used directly via `pg`
- **Auth**: Custom JWT tokens with hashed passwords

## Structure

- `backend/` – Express API (`/api/auth/signup`, `/api/auth/signin`)
- `frontend/` – React app with signup/signin pages and a protected profile page

## Backend setup (`backend/`)

1. Install dependencies:

```bash
cd backend
npm install
```

2. Create `.env` from the example:

```bash
cp .env.example .env
```

3. Edit `.env` and set:

- `SUPABASE_DB_URL` – Postgres connection string from your Supabase project
- `JWT_SECRET` – a strong, random secret string
- (optional) `CLIENT_ORIGIN` – your frontend URL (default: `http://localhost:5173`)

4. Create the `users` table in Supabase:

```sql
create table if not exists users (
  id uuid default gen_random_uuid() primary key,
  email text unique not null,
  password_hash text not null,
  created_at timestamptz default now()
);
```

And a `notes` table to store meeting recording summaries per user:

```sql
create table if not exists notes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references users(id) on delete cascade,
  title text not null,
  transcript text not null,
  summary text not null,
  created_at timestamptz default now()
);
```

5. Run the backend:

```bash
npm run dev
# or
npm start
```

By default it listens on `http://localhost:4000`.

## Frontend setup (`frontend/`)

> The frontend is a React app that will talk to the backend via `/api/auth` endpoints and store the JWT in `localStorage`. Once you run `npm install` inside `frontend/` and start the dev server, you will be able to:
>
> - Sign up with email + password
> - Sign in with email + password
> - Access a sample protected profile page when authenticated

Implementation files:

- Auth API client (signup/signin)
- Auth context (stores token and user)
- Pages: `Signup`, `Signin`, and `Profile`

After you are ready to add the frontend, run:

```bash
cd frontend
npm install
npm run dev
```

