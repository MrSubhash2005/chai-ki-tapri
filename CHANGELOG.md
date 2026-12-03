# 📜 Changelog — CHAI KI TAPRI

All notable changes to this project will be documented in this file.

## [2.0.0] - 2026-12-02 — Admin Security, Branding & Platform Management
### Security & Authentication
- Added dedicated `/admin/login` page and server-side `/admin` protection (`middleware.ts` + `app/admin/page.tsx`).
- Removed all hardcoded demo credentials and auth bypasses; enforced strict `bcryptjs` + MongoDB `AdminUser` verification.
- Added username or email login, sliding-window login rate limiting, password complexity validation, `tokenVersion` session revocation on password change / logout-all, and security headers.
- Hardened `scripts/create-admin.ts` with interactive CLI prompting and password validation.

### Branding & Platform Management
- Adapted the hanging kettle **"चाय Ki Tapri"** logo cleanly into `public/branding/tapri-logo.png` and wired it as the persistent default logo.
- Expanded `Settings` model and created `/api/settings/public` + dynamic `generateMetadata()` so logos, title, tagline, theme colors, SEO, developer profile, social links, maintenance mode, and playback defaults update live without code edits or redeployment.
- Built validated local image upload storage (`lib/storage/index.ts`, `MediaAsset`, `/api/uploads/[...path]`).
- Redesigned responsive Admin Dashboard with 16 sections: Overview, Songs (with preview, pagination, bulk actions), Add Song (AI), Playlists, Moods, all 8 Scenes, Shayari (daily schedule + AI), Artwork & Media, Suggestions, Feedback, Branding, Admin Profile, Website Settings, Database & Health, Activity Logs, and Logout.

## [1.0.0] - 2026-09-23
### Added
- Initial production release of **CHAI KI TAPRI** with immersive canvas rain, bulb lighting, chai steam, Web Audio ambience, vintage radio player, YouTube/Spotify adapters, and AI song classification.
