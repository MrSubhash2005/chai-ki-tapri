# 🚀 GitHub & Vercel Pre-Deployment & Deployment Guide

## 1. Pre-Deployment Checklist
1. **Git Hygiene**: Ensure `.env.local` and `/uploads/*` (except `.gitkeep`) are excluded in `.gitignore`. Never commit secrets or MongoDB URIs.
2. **Database Ready (MongoDB Atlas)**:
   - Cluster created, database user configured (Read/Write).
   - Network Access allows Vercel (`0.0.0.0/0`).
   - Run `npm run seed` to populate moods, all 8 scenes, playlists, Shayari, and default branding/settings.
   - Note: You may start with an **empty `songs` collection**; the homepage renders a clean empty-library state until you add songs in `/admin`.
3. **Admin Account Created**:
   - Run `npm run create-admin` against your MongoDB Atlas URI to create your initial superadmin account.
4. **Build & Test Locally**:
   ```bash
   npx tsc --noEmit
   npm run lint
   npm run test
   npm run build
   ```

---

## 2. Vercel Environment Variables
Add these in **Vercel Project Settings → Environment Variables** (for Production & Preview):
- `MONGODB_URI` = `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/chai-ki-tapri?retryWrites=true&w=majority`
- `AUTH_SECRET` = `<random-32+-char-secret>` (`openssl rand -hex 32`)
- `NEXT_PUBLIC_APP_URL` = `https://your-production-domain.vercel.app`
- `AI_PROVIDER` = `gemini` (optional)
- `GEMINI_API_KEY` = `<your-gemini-key>` (optional)
- `OPENAI_API_KEY` = `<your-openai-key>` (optional)
- `BLOB_READ_WRITE_TOKEN` = `<your-vercel-blob-token>` (recommended on Vercel for persistent runtime logo/artwork uploads)

---

## 3. Post-Deployment Verification Steps
1. Open `https://your-domain.vercel.app/` — verify branding, moods, scenes, Shayari, and empty-library or active song state.
2. Open `https://your-domain.vercel.app/admin` — verify redirect to `/admin/login`.
3. Sign in with your MongoDB admin credentials.
4. Open **Database & Health** — confirm `CONNECTED` status, database name, and collection counts.
5. Add a YouTube or Spotify song in **Add Song (AI)** → approve & save → reload `/` and confirm the new song appears immediately without redeployment.
6. Test playback: confirm songs do **not** autoplay on page load, start only when Play is clicked, and display the live interactive playline.
7. Test **Logout** and confirm `/admin` redirects back to `/admin/login`.
