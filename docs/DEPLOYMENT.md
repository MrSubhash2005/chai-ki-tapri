# 🚀 Vercel & GitHub Deployment Guide

Deploying **Chai Ki Tapri** to GitHub and Vercel takes less than 3 minutes.

---

## 1. Push to GitHub

1. Initialize git (if not already done) and commit all files:
   ```bash
   git init
   git add .
   git commit -m "feat: complete production-ready Chai Ki Tapri"
   ```
2. Create a new repository on [GitHub](https://github.com/new).
3. Push to your repository:
   ```bash
   git remote add origin https://github.com/<your-username>/chai-ki-tapri.git
   git branch -M main
   git push -u origin main
   ```

---

## 2. Deploy on Vercel

1. Log into [Vercel](https://vercel.com) and click **Add New** → **Project**.
2. Select your `chai-ki-tapri` repository.
3. In **Environment Variables**, add:
   - `NEXT_PUBLIC_APP_URL` = `https://your-domain.vercel.app`
   - `MONGODB_URI` = `mongodb+srv://...`
   - `AUTH_SECRET` = `<random-32-char-secret>`
   - `ADMIN_EMAIL` = `admin@chaikitapri.in`
   - `ADMIN_PASSWORD` = `<secure-password>`
   - `AI_PROVIDER` = `gemini`
   - `GEMINI_API_KEY` = `<your-gemini-key>`
4. Click **Deploy**.
5. Once deployed, run your seed script against MongoDB Atlas:
   ```bash
   npm run seed
   ```
6. Your tapri is live worldwide! ☕
