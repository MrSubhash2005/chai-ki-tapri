<<<<<<< HEAD
# ☕ CHAI KI TAPRI (चाय की टपरी)
> *"Ek chai. Ek gaana. Aur thoda sa sukoon."*

An immersive Indian digital chai-stall music experience where visitors listen to mood-driven songs while interacting with an authentic roadside tapri environment. Features realistic canvas rain, interactive tungsten filament bulb, steaming cutting chai, vintage radio player, live local date/time, dynamic branding, and a complete MongoDB-backed Admin Control Room.

---

## 🌟 Key Highlights & Features

- **☕ Authentic Indian Tapri Ambience**: 8 atmospheric scenes (`Main Tapri`, `Baarish Tapri`, `2 AM Tapri`, `90s Retro`, `Romantic Shaam`, `Desi Vibes`, `Yaadein`, `Morning Tapri`) with warm hanging bulb lighting, 60fps canvas rain, steam, and kettle simmer.
- **📻 Vintage Indian Radio Player**: Inspired by classic valve radios with frequency dial, dual-channel volume mixer (Music vs. Ambience), playlists, and official YouTube/Spotify embeds.
- **🔒 Hardened Admin Authentication (`/admin/login`)**:
  - Dedicated login page requiring MongoDB-verified **Username or Email** and **Password**.
  - `bcryptjs` hashing, `HttpOnly` JWT cookies with `tokenVersion` revocation, login rate limiting, password-change session invalidation, and audit logging.
- **🎨 Dynamic Branding & Media Management**:
  - Update desktop/mobile/footer logos, favicon, website title, tagline, colors, SEO metadata, developer profile, and social links directly in `/admin` → **Branding**.
  - Validated image upload pipeline (`/api/admin/media` → `/api/uploads/[...path]`) persisting outside MongoDB documents.
- **🎛️ Complete 16-Section Responsive Admin CMS**:
  - Overview, Songs (preview, bulk ops, pagination, feature/publish toggles), Add Song (AI-assisted), Playlists, Moods, Scenes, Shayari (scheduled daily + AI suggestions), Artwork & Media, Song Suggestions, Feedback, Branding, Admin Profile, Website Settings (Maintenance Mode, defaults), Database & Health, Activity Logs, and Logout.

---

## 🚀 Quick Start & Local Setup

### 1. Prerequisites
- Node.js 18.17+ or Node.js 20+
- MongoDB Atlas or local MongoDB instance

### 2. Installation & Configuration
```bash
cd C:\Users\acer\Desktop\CHAI_KI_TAPRI
npm install
cp .env.example .env.local
```
Configure `MONGODB_URI` and a strong `AUTH_SECRET` in `.env.local`.

### 3. Seed Database & Create Admin Account
```bash
# Seed moods, 8 scenes, playlists, songs, shayari, and default branding
npm run seed

# Create your MongoDB administrator account interactively
npm run create-admin
```

### 4. Run Development Server
```bash
npm run dev
```
- Public Tapri: [http://localhost:3000](http://localhost:3000)
- Admin Login: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

---

## 🧪 Testing, Lint & Build

```bash
npm run lint
npm run test
npm run build
```

---

## 📖 Detailed Documentation

- [Authentication & Security Guide](docs/AUTHENTICATION.md)
- [Branding & Media Management](docs/BRANDING.md)
- [Admin CMS Guide (16 Modules)](docs/ADMIN_GUIDE.md)
- [MongoDB Setup & Collections](docs/DATABASE.md)
- [REST API Specifications](docs/API.md)
- [Security Architecture](docs/SECURITY.md)
- [Deployment on GitHub & Vercel](docs/DEPLOYMENT.md)
- [Architecture & Design](docs/ARCHITECTURE.md)
- [Music Source & Copyright Compliance](docs/MUSIC_SOURCES.md)
- [AI Model Integration](docs/AI.md)
- [Testing Guide](docs/TESTING.md)
- [Future Updates & Extensibility](docs/FUTURE_UPDATES.md)
=======
# chai-ki-tapri
A chai-inspired music and ambience platform for time pass.
>>>>>>> 5b3246c8c200ba53e04a8fa36aeb046b4976bcdc
