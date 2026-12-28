# LeetPulse

Full-stack MERN web application that ingests a public LeetCode profile, surfaces under-practiced DSA topics, generates tailored practice recommendations, optimizes user code with Big-O diagnostics, and schedules active-recall revisions using **Gemini** (`@google/genai`) with strict JSON Schema structured outputs.

## Stack

- **Frontend (`/client`)**: React 18 (Vite), Tailwind CSS, React Router, Recharts, Monaco Editor (`@monaco-editor/react`), Lucide Icons.
- **Backend (`/server`)**: Node.js, Express, Helmet, CORS, rate limiting, Zod validation, structured error handling.
- **Database**: MongoDB with Mongoose models (`UserProfileCache` with TTL index, `QuestionRecommendation`, `RevisionItem`). Automatically falls back to a seeded in-memory store if `MONGODB_URI` is unset or unreachable so you can demo locally right away.
- **AI**: Official `@google/genai` SDK using `GEMINI_MODEL` (`gemini-helium` default) with automatic fallback to `GEMINI_FALLBACK_MODEL` (`gemini-3.5-flash-lite`) and strict JSON Schema (`responseJsonSchema`). Never exposed to the client.

## Features

1. **Profile Ingestion & Diagnostics (`/`)**
   - Look up any LeetCode username (e.g. `vaibhavvvv7`, `neetcode`, or `demo-cp`) via LeetCode's public GraphQL endpoint with MongoDB TTL caching (`15m` default) and realistic fallback mock data when blocked.
   - Displays difficulty breakdown (Recharts donut), topic mastery vs benchmark bars, weakest DSA gaps, contest rating, streak, and up to ~20 recent submissions.
   - Explicitly notes LeetCode's public API limitation (metadata only, no source code) with one-click jump into the Code Optimizer.

2. **Practice Question Recommender (`/practice`)**
   - Calls Gemini with weak topics and recent submissions to return 5–8 tailored LeetCode-style problems (title, URL slug, difficulty, target pattern, why-it-matters rationale, estimated minutes).
   - Filter by search text, difficulty, topic tag, and practiced status with persistence in MongoDB.

3. **Code Optimizer & Complexity Analyzer (`/optimizer`)**
   - Split-pane Monaco editor workspace supporting C++ (default), Python, JavaScript, and TypeScript.
   - Includes a **"No comments / minimal style"** toggle.
   - Returns time/space complexity (before → after), bottleneck diagnosis, optimized code with copy button, dry-run edge cases, and trade-offs.

4. **Spaced-Repetition Revision Engine (`/revisions`)**
   - SM-2 / Leitner hybrid scheduler (`1d`, `3d`, `7d`, `14d`, `30d` intervals across Boxes 1–5).
   - **Flash Revision** mode generates a 3-bullet intuition recap, a trick/edge-case prompt, and a recall check — keeping full code hidden behind a reveal button until clicked.

## Quick Start

### 1. Configure Environment

Copy `.env.example` to `.env` in the repository root:

```bash
cp .env.example .env
```

Key variables:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/leetpulse
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-helium
GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite
LEETCODE_CACHE_TTL_MINUTES=15
CLIENT_ORIGIN=http://localhost:5173
```

### 2. Install Dependencies

```bash
npm install
npm run install:all
```

### 3. (Optional) Seed MongoDB

If you have MongoDB running and configured in `.env`:

```bash
npm run seed
```

### 4. Run Development Servers

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api` (health check: `GET /api/health`)

## Deploy to Vercel

This repo includes [vercel.json](./vercel.json) and a serverless API entrypoint at [api/index.js](./api/index.js) so both the Vite React frontend and Express REST API deploy together in a single Vercel project:

1. Push this repo to GitHub and import it in **Vercel** (`Add New Project`).
2. Vercel auto-reads `vercel.json`:
   - Install Command: `npm install && npm run install:all`
   - Build Command: `npm run build`
   - Output Directory: `client/dist`
   - `/api/*` routes invoke the Express serverless function (`api/index.js`); all other routes fall back to `index.html` for React Router.
3. Add Environment Variables in **Vercel Project Settings → Environment Variables**:
   - `GEMINI_API_KEY` *(your Gemini API key — never prefixed with `VITE_`)*
   - `GEMINI_MODEL` (`gemini-helium`)
   - `GEMINI_FALLBACK_MODEL` (`gemini-3.5-flash-lite`)
   - `MONGODB_URI` *(recommended: MongoDB Atlas connection string so cache, recommendations, and revision history persist across serverless invocations)*
   - `LEETCODE_CACHE_TTL_MINUTES` (`15`)
4. Deploy!

## REST API Overview

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service, MongoDB mode, and Gemini configuration status |
| `GET` | `/api/profile/:username` | Cached or live LeetCode stats (`?refresh=true`, `?mock=true`) |
| `GET` | `/api/recommendations/:username` | List saved recommendations (`difficulty`, `topic`, `status` filters) |
| `POST` | `/api/recommendations/generate` | Generate 5–8 tailored questions via Gemini |
| `PATCH` | `/api/recommendations/:id/practice` | Toggle `practiced` status |
| `DELETE` | `/api/recommendations/:id` | Delete a recommendation |
| `POST` | `/api/optimizer/analyze` | Analyze & optimize pasted code via Gemini |
| `GET` | `/api/revisions` | List revision queue (`?username=`, `?dueOnly=true`) |
| `POST` | `/api/revisions` | Save or update a problem in the Revision Queue |
| `POST` | `/api/revisions/:id/review` | Record SM-2/Leitner recall rating (`again`, `hard`, `good`, `easy`) |
| `POST` | `/api/revisions/:id/flash` | Generate/retrieve cached Flash Revision recap |
| `DELETE` | `/api/revisions/:id` | Delete a revision card |

## Project Structure

```text
LeetPulse/
├── .env.example
├── package.json
├── client/
│   ├── src/
│   │   ├── components/   # Layout, DifficultyBadge, CodeBlock, Toast
│   │   ├── context/      # Shared profile, health, due badge & toast state
│   │   ├── pages/        # Diagnostics, Practice, Optimizer, Revisions
│   │   └── services/     # Typed fetch API client
│   └── vite.config.js
└── server/
    └── src/
        ├── config/       # env loader & Mongoose connection
        ├── data/         # Fallback mock profiles & seed builders
        ├── models/       # UserProfileCache, QuestionRecommendation, RevisionItem
        ├── routes/       # Express REST routers
        ├── scripts/      # MongoDB seed script
        ├── services/     # LeetCode GraphQL, Gemini SDK, unified dataStore
        └── utils/        # SM-2/Leitner scheduler, Zod validators, error handler
```
