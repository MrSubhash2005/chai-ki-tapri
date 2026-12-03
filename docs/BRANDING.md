# 🎨 Branding & Media Management — CHAI KI TAPRI

## Overview

All visual branding, metadata, colors, logos, developer profile details, and social links are stored dynamically in MongoDB (`settings` collection, `key: "global"`) and rendered across the public website without requiring code edits or redeployment.

---

## Editable Branding Properties

Inside `/admin` → **Branding**:
- **Website Title & Tagline**: Updates the header badge, loading screen, and browser `<title>` / OpenGraph tags.
- **Logos & Favicon**:
  - Desktop Logo (`branding.logoUrl`)
  - Mobile Logo (`branding.mobileLogoUrl`)
  - Favicon (`branding.faviconUrl`)
  - Footer Logo (`branding.footerLogoUrl`)
  - Default Background Artwork (`branding.backgroundArtworkUrl`)
  - OpenGraph Social Preview Image (`seo.ogImageUrl`)
- **Theme Colors**: Primary accent color and secondary wood/chai color (validated hex values).
- **Footer Text**: Displayed across the public footer and Developer card.
- **Developer Profile**: Name, role, bio, avatar, GitHub, LinkedIn, Email, Portfolio.
- **Social Media Links**: Instagram, YouTube, Twitter/X, Spotify.

---

## Default Adapted Theme Logo

The default logo at `public/branding/tapri-logo.png` is adapted from the hanging kettle **"चाय Ki Tapri"** artwork with a clean transparent background and warm drop-shadow framing so it integrates seamlessly into the dark roadside chai tapri aesthetic.

---

## Image Upload Architecture

- Uploaded images are **never** stored as large binary blobs in MongoDB.
- Files are validated in `lib/storage/index.ts` (allowed MIME types: PNG, JPEG, WEBP, SVG, ICO; magic-byte check; max 5MB), saved persistently under `uploads/<category>/`, served via `/api/uploads/<category>/<filename>`, and indexed in the `mediaassets` MongoDB collection.
