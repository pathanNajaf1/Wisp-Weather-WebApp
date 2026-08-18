# Wisp — Weather & Air-Quality Dashboard

Full MERN app: JWT auth, 10-minute cached weather lookups, full AQI
pollutant breakdowns, a 5-day forecast, saved cities, hourly historical
snapshots, a Leaflet map, and a multi-page React Router structure (public
landing page, protected dashboard/detail/compare/map/profile pages, dynamic
`/city/:cityName` routes, and a 404 catch-all).

## Pages

| Route | Access | What it does |
|---|---|---|
| `/` | public | Landing page |
| `/login`, `/register` | public only | Auth |
| `/dashboard` | protected | Search + saved-city overview |
| `/city/:cityName` | protected | Full station report — forecast, AQI breakdown, sunrise/sunset |
| `/compare` | protected | Two saved cities side by side |
| `/map` | protected | Full-page map of saved cities |
| `/profile` | protected | Units toggle (°C/°F), manage saved cities |
| `*` | — | 404 |

## Structure

```
wisp/
  server/   Express + MongoDB API
  client/   React (Vite) frontend
```

## 1. Backend setup

```bash
cd server
npm install
```

`server/.env` is already filled in with the credentials you gave me:

```
PORT=5000
OPENWEATHER_API_KEY=...
MONGO_URI=...
JWT_SECRET=...
CLIENT_ORIGIN=http://localhost:5173
```

**Before you push this to GitHub:** `.env` is already in `.gitignore`, so it
won't be committed — double check with `git status` the first time. Use
`.env.example` as the template anyone else (or future you) should fill in.

**Also:** since that Mongo password was pasted in plaintext during our chat,
rotate it in Atlas (Database Access → edit user → new password) once you've
got things running, and update `.env` with the new one.

Run it:
```bash
npm run dev      # requires nodemon (already in devDependencies)
# or
npm start
```

You should see:
```
✅ MongoDB connected
🚀 Wisp API running on port 5000
🕒 Hourly weather-history snapshot job scheduled
```

## 2. Frontend setup

```bash
cd client
npm install
npm run dev
```

Opens on `http://localhost:5173`, already pointed at `http://localhost:5000/api`
via `client/.env`.

## 3. Try it

1. Register an account.
2. Search a city — first request hits OpenWeatherMap, gets cached in Mongo
   for 10 minutes.
3. Save a couple of cities — they show up as chips, and on the map.
4. Click "Trend" history — empty until the hourly cron job runs, or trigger
   it manually for testing:
   ```bash
   curl -X POST http://localhost:5000/api/history/snapshot-now/london
   ```

## API reference

| Method | Route | Auth | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | — | `{ username, email, password }` |
| POST | `/api/auth/login` | — | `{ email, password }` |
| GET | `/api/auth/me` | ✓ | current user |
| PATCH | `/api/auth/preferences` | ✓ | `{ preferredUnits: "metric" \| "imperial" }` |
| POST | `/api/auth/cities` | ✓ | `{ city }` — save |
| DELETE | `/api/auth/cities/:city` | ✓ | remove saved city |
| GET | `/api/weather/:city?units=metric` | — | cached weather + full AQI (index + pollutant components) |
| GET | `/api/weather/:city/forecast?units=metric` | — | 5-day forecast, aggregated from 3-hour intervals |
| GET | `/api/geo/search?q=` | — | geocoding-based city search, powers the autocomplete dropdown |
| GET | `/api/history/:city` | — | historical snapshots |
| POST | `/api/history/snapshot-now/:city` | — | manual trigger (testing only — consider removing or protecting this before deploying live) |

## Known trade-offs / things to revisit before a portfolio demo

- The manual `snapshot-now` route is unauthenticated — fine for local dev,
  but lock it down (or delete it) before deploying somewhere public.
- History charts stay empty until the hourly cron has run a few times, or
  you seed data by calling `snapshot-now` a handful of times for a city you
  plan to demo.
- No rate limiting on `/api/weather/:city` beyond the 10-minute cache — add
  `express-rate-limit` if this ever goes properly public.
- Map icons load from `unpkg.com` at runtime (standard Leaflet workaround) —
  fine for dev/demo, but be aware it's an external dependency.
