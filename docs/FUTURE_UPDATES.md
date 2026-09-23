# 🛠️ Future Updates & Extensibility Guide

CHAI KI TAPRI is architected with strict modularity so new features can be added in seconds without rewriting or refactoring existing code.

---

## 1. Adding a New Mood (e.g. "Punjabi" or "Safar")

### Via Admin Dashboard (Zero Code)
1. In MongoDB Atlas or through the `/admin` CMS, insert a new mood document:
   ```json
   {
     "name": "PUNJABI",
     "slug": "punjabi",
     "displayNameHindi": "पंजाबी तड़का",
     "description": "भांगड़ा, ढोल और कड़क मसाला चाय",
     "icon": "Music",
     "order": 11,
     "active": true
   }
   ```
2. The mood pill will appear immediately on the visitor homepage and in the Admin song editor!

---

## 2. Adding a New Scene (e.g. "Highway Dhaba" or "Winter Fog Tapri")

1. Place your scene background image in `public/scenes/<scene-name>.jpg`.
2. Insert a document in the `scenes` collection (or `INITIAL_SCENES` in `lib/db/mockData.ts`):
   ```json
   {
     "name": "Highway Dhaba",
     "slug": "highway-dhaba",
     "displayNameHindi": "हाईवे ढाबा",
     "backgroundImage": "/scenes/highway-dhaba.jpg",
     "lighting": { "ambient": "rgba(30, 20, 10, 0.4)", "bulbColor": "#FFA000", "glowRadius": 60, "dimOpacity": 0.3 },
     "rain": { "enabled": false, "defaultIntensity": "off" },
     "steam": { "enabled": true, "density": 1.5 },
     "defaultMood": "desi-vibes",
     "active": true,
     "order": 6
   }
   ```
3. The Scene Engine dynamically renders the new background and adjusts lighting controls automatically.

---

## 3. Adding a New Music Source (e.g. SoundCloud)

1. Create `lib/music-sources/soundcloud.ts` implementing `MusicSourceAdapter`.
2. Add an instance to the `adapters` array in `lib/music-sources/index.ts`.
3. The platform is instantly recognized when administrators paste links in `/admin`.

---

## 4. Adding a New AI Provider (e.g. Anthropic Claude / DeepSeek)

1. Create `lib/ai/claude.ts` implementing `AIProvider`.
2. In `lib/ai/classifier.ts`, instantiate the provider when `process.env.AI_PROVIDER === 'claude'`.

---

## 5. Changing Developer Profile Information

Update the `developer` fields in `models/Settings.ts` or set environment variables in `.env.local`:
- `DEV_NAME`
- `DEV_BIO`
- `DEV_GITHUB`
- `DEV_LINKEDIN`
- `DEV_EMAIL`
- `DEV_PORTFOLIO`
