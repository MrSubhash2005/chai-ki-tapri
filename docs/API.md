# ☕ Chai Ki Tapri — REST API Documentation

## Public Endpoints

- `GET /api/settings/public` — Returns dynamic site branding, SEO, developer profile, social links, maintenance status, and playback defaults.
- `GET /api/songs` — Lists active songs (`mood`, `sceneId`, `playlistId`, `search`). Non-active status queries require admin auth.
- `GET /api/moods` — Lists active moods ordered by `order`.
- `GET /api/scenes` — Lists active scenes with lighting, rain, and steam config.
- `GET /api/playlists` — Lists active public playlists.
- `GET /api/shayari` — Fetches Shayari (`mood`, `random=true`, prioritizing scheduled daily Shayari).
- `POST /api/feedback` — Rate-limited visitor feedback submission.
- `POST /api/suggestions` — Rate-limited visitor song suggestion submission.
- `GET /api/uploads/[...path]` — Safely serves uploaded branding and artwork assets.

## Authentication Endpoints

- `POST /api/auth/login` — Rate-limited login with `identifier` (username or email) + `password` verified against MongoDB `AdminUser`. Sets HTTP-only cookie.
- `POST /api/auth/logout` — Clears session cookie and logs logout.
- `GET /api/auth/me` — Returns current verified admin session or `401`.

## Admin Endpoints (HTTP 401 if unauthenticated)

- `GET /api/admin/stats` — Real MongoDB dashboard KPIs & recently added songs.
- `POST /api/admin/analyze-song` — Detects YouTube/Spotify source, extracts metadata, runs AI suggestions.
- `POST /api/songs`, `PUT /api/songs/[id]`, `DELETE /api/songs/[id]` — Song CRUD.
- `POST /api/admin/songs/bulk` — Bulk activate, draft, archive, delete, or assign mood.
- `GET/POST /api/admin/moods`, `PUT/DELETE /api/admin/moods/[id]` — Mood CRUD.
- `GET/POST /api/admin/playlists`, `PUT/DELETE /api/admin/playlists/[id]` — Playlist CRUD.
- `GET/POST /api/admin/scenes`, `PUT/DELETE /api/admin/scenes/[id]` — Scene CRUD.
- `GET/POST /api/admin/shayari`, `PUT/DELETE /api/admin/shayari/[id]`, `POST /api/admin/shayari/generate` — Shayari CRUD & AI suggestions.
- `GET/POST /api/admin/media`, `DELETE /api/admin/media/[id]` — Image upload & media asset management.
- `PUT/DELETE /api/admin/suggestions/[id]` & `PUT/DELETE /api/admin/feedback/[id]` — Moderation actions.
- `GET/PUT /api/admin/settings` — Branding, SEO, developer profile, social links, maintenance & general settings.
- `GET/PUT /api/admin/profile`, `POST /api/admin/profile/password`, `POST /api/admin/profile/logout-all` — Admin profile & session security.
- `GET /api/admin/health` — Safe MongoDB connection diagnostics & collection counts.
- `GET /api/admin/logs` — Paginated activity audit logs.
