# Forbes Reference News Portal

Cleanly separated full-stack application:
- **`frontend/`** — Next.js 14 App Router UI with centralized config (`src/config/siteConfig.ts`, `src/config/taxonomy.ts`, `src/config/homepageConfig.ts`)
- **`backend/`** — Standalone Node.js + Express API Server with MySQL (`mysql2`), JWT auth, and saved articles
- **`database/`** — MySQL schema (`database/forbes.sql`)

## Running Locally

### 1. Database (MySQL / XAMPP)
- Start MySQL (XAMPP / phpMyAdmin) and create database `forbes_news` (or import `database/forbes.sql`).
- The backend also auto-creates `users`, `articles`, and `saved_articles` tables on startup if they don't exist yet.

### 2. Start the Backend API Server (`http://localhost:5000`)
```bash
cd backend
npm install
npm run dev
```

### 3. Start the Frontend (`http://localhost:3000`)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.
