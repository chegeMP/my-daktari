# My Daktari

Calorie tracking app: log meals with food photos, read nutrition blogs, and get meal recommendations.

**Stack:** React (Vite) frontend · Python (FastAPI) API · Supabase (PostgreSQL, Auth, Storage)

## Features

| Area | What you get |
|------|----------------|
| Dashboard | Today’s calories vs goal, recent meals, quick meal ideas |
| Log meal | Upload food photo → AI estimates calories (you confirm & save) |
| Blogs | Nutrition articles (no login required) |
| Recommendations | Meal ideas based on calories remaining |
| Profile | Daily calorie goal and dietary preferences |

## Setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Run `supabase/migrations/001_initial_schema.sql` in the **SQL Editor**.
3. Enable **Email** auth under **Authentication → Providers**.
4. Copy **Project URL**, **anon key**, and **service role key** from **Settings → API**.  
   (The **Postgres connection string** under **Database** is only for direct SQL tools — not for this app’s API/frontend.)

### 2. Backend `.env`

```powershell
cd c:\Users\markpaul.chege\Desktop\my_daktari
copy .env.example .env
# Edit .env with Supabase keys
```

### 3. Frontend `.env`

```powershell
cd frontend
copy .env.example .env
# Same Supabase URL + anon key as backend
# VITE_API_URL=          # leave empty in dev (uses Vite proxy)
# VITE_API_URL=http://127.0.0.1:8000   # or set this if not using proxy
```

### 4. Run both servers

**Terminal 1 — API** (no venv activation needed on Windows):

```powershell
cd c:\Users\markpaul.chege\Desktop\my_daktari
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

**Terminal 2 — Frontend:**

```powershell
cd c:\Users\markpaul.chege\Desktop\my_daktari\frontend
npm install
npm run dev
```

Open **http://localhost:5173** — this is the app UI.

API docs (for developers): **http://127.0.0.1:8000/docs**

### 5. First user

1. Open the app → **Create an account**.
2. If Supabase requires email confirmation, confirm via email or disable confirmation in **Authentication → Settings**.
3. Log a meal from **Log meal**.

## Project layout

```
app/                   # FastAPI backend
frontend/src/        # React UI
supabase/migrations/ # Database schema + seed blogs
```

## API reference

| Area | Endpoints |
|------|-----------|
| Profile | `GET/PATCH /api/profile` |
| Meals | `GET/POST /api/meals`, `POST /api/meals/with-photo` |
| Blogs | `GET /api/blogs`, `GET /api/blogs/{slug}` |
| Recommendations | `GET /api/recommendations/meals` |

## AI calorie estimates (Groq)

1. Get an API key from [Groq Console](https://console.groq.com/keys)
2. Add to root `.env`: `GROQ_API_KEY=gsk_...`
3. Restart the API — on **Log meal**, upload a photo (under 4 MB); calories are estimated via Groq vision

## Next steps

- Richer recommendations and meal plans
