# ☕ MongoDB Setup & Architecture Guide

This document provides a step-by-step guide to configuring MongoDB Atlas for **Chai Ki Tapri**.

---

## 1. MongoDB Atlas Setup (Step-by-Step)

1. **Create an Account**: Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and register or log in.
2. **Create a Free Cluster**:
   - Choose **M0 Free Tier** (Free forever).
   - Select your preferred cloud provider (AWS, GCP, or Azure) and nearest region (e.g. `ap-south-1` for Mumbai).
3. **Configure Database Access (User)**:
   - Go to **Security** → **Database Access**.
   - Click **Add New Database User**.
   - Set Authentication Method to **Password**.
   - Create a username (e.g. `tapri_admin`) and secure password.
   - Assign the user role `Read and write to any database`.
4. **Configure Network Access (IP Whitelist)**:
   - Go to **Security** → **Network Access**.
   - Click **Add IP Address**.
   - Choose **Allow Access from Anywhere** (`0.0.0.0/0`) so Vercel serverless functions can connect.
5. **Get Connection String**:
   - Click **Connect** on your Database Cluster.
   - Select **Drivers** (Node.js).
   - Copy the URI, which looks like:
     ```
     mongodb+srv://<username>:<password>@cluster0.mongodb.net/chai-ki-tapri?retryWrites=true&w=majority
     ```
6. **Set Environment Variable**:
   - In `.env.local` (local) or Vercel Environment Variables:
     ```env
     MONGODB_URI=mongodb+srv://tapri_admin:<your_password>@cluster0.mongodb.net/chai-ki-tapri?retryWrites=true&w=majority
     ```

---

## 2. Seeding Initial Data

Run the automated seed command to populate standard moods, scenes, sample shayari, and curated songs:

```bash
npm run seed
```

This creates documents in:
- `songs` (Indexed on `status`, `moods`, `sceneId`)
- `moods` (Indexed on `slug`, `order`)
- `scenes` (Indexed on `slug`, `active`)
- `shayaris` (Indexed on `moodSlug`, `active`)

---

## 3. Database Resilience & In-Memory Fallback

If `MONGODB_URI` is not provided or Atlas temporarily drops connection, the app switches automatically to the internal memory cache in `lib/db/repository.ts`. The visitor never sees a raw database stack trace; instead, the application remains fully functional with fallback data.
