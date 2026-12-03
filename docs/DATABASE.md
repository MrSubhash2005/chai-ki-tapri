# ☕ MongoDB Setup & Collections Guide

## 1. Environment Configuration
Set `MONGODB_URI` in `.env.local` (locally) or Vercel Environment Variables:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/chai-ki-tapri?retryWrites=true&w=majority
```
Never commit `.env.local` or hardcode database passwords in source files.

## 2. Database Collections
- `adminusers`: Admin accounts (`name`, `username`, `email`, `passwordHash`, `role`, `tokenVersion`, `lastLoginAt`, `passwordChangedAt`).
- `songs`: Song catalog with moods, scene, playlists, artwork, featured & publication status.
- `moods`: Dynamic mood filters (`ALL`, `ROMANTIC`, `CHILL`, `YADEIN`, `DESI VIBES`, `BHOJPURI`, `BAARISH`, `2 AM`, `90s`, `2000s`, plus custom moods).
- `playlists`: Curated public/private playlists with song references and cover artwork.
- `scenes`: 8 configurable tapri scenes with lighting, rain, steam, and default mood settings.
- `shayaris`: Hindi/English Shayari with mood mapping and daily `scheduledDate`.
- `settings`: Global branding, logos, theme colors, SEO metadata, developer profile, social links, maintenance mode, and playback defaults (`key: "global"`).
- `mediaassets`: Metadata for uploaded branding and artwork images.
- `feedbacks`: Visitor feedback entries (`unread` / `reviewed` / `archived`).
- `songsuggestions`: Visitor song suggestions (`pending` / `approved` / `rejected`).
- `activitylogs`: Admin audit trail (`auth`, `song`, `branding`, `settings`, etc.).

## 3. Seeding & Admin Initialization
```bash
# Seed moods, 8 scenes, playlists, songs, shayari, and default branding
npm run seed

# Create or update your admin account interactively
npm run create-admin
```

## 4. Persistent Writes & Health Monitoring
- All administrative writes require an active MongoDB connection (`requireDb()`). The system never silently fakes persistence in memory.
- View real-time connection state, ping latency, and collection counts in `/admin` → **Database & Health**.
