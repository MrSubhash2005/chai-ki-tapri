# ☕ CHAI KI TAPRI (चाय की टपरी)
> *"Ek chai. Ek gaana. Aur thoda sa sukoon."*

An immersive Indian digital chai-stall music experience where visitors listen to mood-driven songs while interacting with an authentic roadside tapri environment. Features realistic canvas rain, interactive tungsten filament bulb, steaming cutting chai, vintage radio player, live local date/time, and AI-assisted music curation.

---

## 🌟 Key Highlights & Features

- **☕ Authentic Indian Tapri Ambience**: Visual scenes featuring warm tea stalls, cutting chai glasses, vintage kettles, and relatable social gatherings of friends chatting at dusk.
- **💡 Interactive Filament Bulb**: Tap cycles `ON` → `DIM` → `OFF` → `ON`, dynamically shifting the lighting, shadows, and mood of the entire scene.
- **🌧️ 60fps Canvas Rain Engine**: Smooth rainfall with puddle splash ripples and synchronized rain sound.
- **📻 Vintage Indian Radio Player**: Inspired by nostalgic Philips/Murphy valve radios with frequency scales, moving needles, and dual-channel volume controls.
- **🔊 Dual-Channel Audio Architecture**:
  - Independent **Music Volume**
  - Independent **Ambience Volume** (Rain, kettle simmer, night crickets via Web Audio API)
- **🧠 AI-Assisted Song Classification**:
  - Automatically identifies YouTube or Spotify links.
  - Generates recommended moods, era, energy level, tapri scene, tags, and custom Hindi Shayari using **Google Gemini** or **OpenAI**.
  - Admin reviews and edits before saving to MongoDB with zero code changes or redeployments!
- **📜 Aaj Ki Shayari**: Heartfelt Hindi poetry rendered in Devanagari calligraphy matching the active mood.
- **☕ SURPRISE ME**: 1-click button picks an unexpected classic, matches the mood, changes the scene, and starts playback.
- **🔒 Full Admin CMS (`/admin`)**:
  - Secure authentication with bcrypt and HTTP-only JWT cookies.
  - Song table with search, mood filters, status toggles, and edit modals.
  - Queues for visitor song suggestions and feedback ("Chai Pe Charcha").
- **🛡️ Legal & Safe Music Integration**: Official YouTube IFrame embeds without scraping or downloading copyrighted commercial audio files.
- **⚡ Zero-Crash Local & Demo Fallback**: Works immediately out of the box with an in-memory repository even before configuring MongoDB Atlas!

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router, Server & Client Components)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) with custom Chai color tokens & glassmorphism
- **Database**: [MongoDB](https://www.mongodb.com/) via [Mongoose](https://mongoosejs.com/) (with in-memory resilience)
- **Audio & Visuals**: HTML5 Canvas, Web Audio API synthesis, Lucide React icons
- **AI Integration**: [@google/generative-ai](https://www.npmjs.com/package/@google/generative-ai), [openai](https://www.npmjs.com/package/openai)
- **Auth & Security**: JWT (`jsonwebtoken`), `bcryptjs`, HTTP-only secure cookies
- **Testing**: [Vitest](https://vitest.dev/)

---

## 🚀 Quick Start & Local Setup

### 1. Prerequisites
- Node.js 18.17+ or Node.js 20+
- npm or yarn

### 2. Installation
Clone or navigate to the project directory:
```bash
cd C:\Users\acer\Desktop\CHAI_KI_TAPRI
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
*(The application works immediately in demo mode even if you leave `.env.local` blank!)*

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔐 Admin Control Room (`/admin`)

- Navigate to [http://localhost:3000/admin](http://localhost:3000/admin)
- **Default Local Demo Credentials**:
  - **Email**: `admin@chaikitapri.in`
  - **Password**: `Tapri@2026`
- **To create a custom admin in MongoDB Atlas**:
  ```bash
  npm run create-admin <email> <password> <name>
  ```

---

## 🧪 Testing & Verification

Run the Vitest test suite:
```bash
npm run test
```

Build for production:
```bash
npm run build
```

---

## 📖 Detailed Documentation

Comprehensive documentation guides are available in the [`docs/`](./docs) folder:
- [Architecture & Design](docs/ARCHITECTURE.md)
- [MongoDB Atlas Setup Guide](docs/DATABASE.md)
- [REST API Specifications](docs/API.md)
- [Admin CMS & 1-Click AI Guide](docs/ADMIN_GUIDE.md)
- [Deployment on GitHub & Vercel](docs/DEPLOYMENT.md)
- [Music Source & Copyright Compliance](docs/MUSIC_SOURCES.md)
- [AI Model Integration](docs/AI.md)
- [Security & Authentication](docs/SECURITY.md)
- [Testing Guide](docs/TESTING.md)
- [Future Updates & Extensibility](docs/FUTURE_UPDATES.md)

---

## ⌨️ Desktop Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` | Play / Pause Music |
| `→` | Next Song |
| `←` | Previous Song |
| `R` | Toggle Rain (Light / Heavy / Off) |
| `L` | Toggle Bulb (On / Dim / Off) |
| `S` | Next Shayari |
| `Esc` | Close Open Modals |

---

## ☕ License & Attribution

Crafted with love for nostalgic Indian chai stalls, warm memories, and timeless melodies.
Music streamed exclusively through official third-party embeds (YouTube). All rights remain with respective artists and music labels.
