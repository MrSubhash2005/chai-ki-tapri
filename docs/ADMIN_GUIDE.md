# ☕ Admin Guide — CHAI KI TAPRI

## Accessing the Admin Control Room

1. Clicking **Admin** (settings icon) on the homepage navigates to `/admin`.
2. Unauthenticated requests are automatically redirected to `/admin/login`.
3. Sign in with your MongoDB-stored **Username or Email** and **Password**.
4. To initialize or reset an admin account in MongoDB, run:
   ```bash
   npm run create-admin
   ```

---

## Admin Dashboard Sections (16 Modules)

1. **Overview**: Live MongoDB statistics (songs, active/inactive counts, playlists, moods, scenes, Shayari, pending suggestions, unread feedback, recently added songs).
2. **Songs**: Search, filter by mood/scene/status, pagination, inline YouTube/Spotify preview, feature toggle, publish/draft toggle, edit, delete, and bulk operations (publish, draft, assign mood, delete).
3. **Add Song (AI)**: Paste a YouTube or Spotify track URL → auto-detect source & fetch metadata → AI suggests moods, era, language, scene, tags, and Shayari → edit/upload custom artwork → approve & save to MongoDB.
4. **Playlists**: Create playlists, edit names/descriptions, upload cover artwork, assign/remove songs, toggle public/private and featured status.
5. **Moods**: Add/edit/delete dynamic moods, upload mood icons, set display order, and toggle visibility on the homepage.
6. **Scenes**: Manage all 8 Tapri scenes (Main Tapri, Baarish Tapri, 2 AM Tapri, 90s Retro, Romantic Shaam, Desi Vibes, Yaadein, Morning Tapri), upload backgrounds, and configure lighting/rain/steam.
7. **Shayari**: Add/edit/delete Shayari, schedule daily Shayari by date, assign moods, and generate AI suggestions (attributed to `— Chai Ki Tapri AI`).
8. **Artwork & Media**: Upload validated PNG/JPG/WEBP/SVG/ICO assets (max 5MB), copy asset URLs, or remove unused files.
9. **Song Suggestions**: Review visitor song requests, analyze & add directly, approve/reject, or delete.
10. **Feedback**: Review "Chai Pe Charcha" ratings and messages, mark as reviewed, or delete.
11. **Branding**: Update desktop/mobile/footer logos, favicon, website title, tagline, theme colors, SEO metadata, developer profile, and social links.
12. **Admin Profile**: Update display name, username, email, bio, change password (with session invalidation), or logout from all sessions.
13. **Website Settings**: Toggle maintenance mode, homepage featured title, default scene/mood, default music & ambient volumes, and contact details.
14. **Database & Health**: Monitor MongoDB connection state, database name, ping latency, last check timestamp, and live collection counts.
15. **Activity Logs**: Audit trail of admin logins, failed attempts, catalog edits, and branding updates.
16. **Logout**: Securely terminates the admin session cookie.
