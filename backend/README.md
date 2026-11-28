# Standalone Backend API (`refatsweb-api`)

This folder contains the extracted Node.js + Express backend previously served from the root `server.ts`.

## Local Development

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

## Separate Hosting (Render, Railway, Fly.io, Cloud Run)

1. Deploy this `backend/` directory as a Node service with start command `npm start`.
2. Set environment variables from `.env.example` (`GEMINI_API_KEY`, `ADMIN_PASSCODE`, `ALLOWED_ORIGINS=https://your-site.pages.dev,https://refatsweb.com`).
3. In your Cloudflare Pages project settings, set `VITE_API_BASE_URL` to your deployed backend URL (for example `https://api.refatsweb.com`) and redeploy the static frontend.
