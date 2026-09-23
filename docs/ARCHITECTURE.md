# ☕ CHAI KI TAPRI — System Architecture

> *"Ek chai. Ek gaana. Aur thoda sa sukoon."*

## 1. High-Level Architecture

CHAI KI TAPRI is an immersive digital chai stall that blends music discovery, interactive browser ambience, nostalgic aesthetics, and AI-assisted catalog management.

```
                              +---------------------------------+
                              |        Next.js 14 App Router    |
                              |         (React 18 + TS)         |
                              +---------------------------------+
                                               |
                     +-------------------------+-------------------------+
                     |                                                   |
                     v                                                   v
       +----------------------------+                      +----------------------------+
       |     Visitor Experience     |                      |       Admin Control CMS    |
       |            (/)             |                      |          (/admin)          |
       +----------------------------+                      +----------------------------+
       | • Scene Engine (Canvas)    |                      | • Secure Auth (JWT Cookie) |
       | • Dynamic Mood Selector    |                      | • Song CRUD & Bulk Ops     |
       | • Dual-Channel Audio Mixer |                      | • AI URL Auto-Classifier   |
       | • Aaj Ki Shayari           |                      | • Moods & Scenes Manager   |
       | • Interactive Hotspots     |                      | • Visitor Suggestions Queue|
       | • Live Date/Time Engine    |                      | • Feedback (Charcha) Hub   |
       +----------------------------+                      +----------------------------+
                     |                                                   |
                     +-------------------------+-------------------------+
                                               |
                                               v
                              +---------------------------------+
                              |          REST API Routes        |
                              |     (/api/songs, moods, etc.)   |
                              +---------------------------------+
                                               |
                     +-------------------------+-------------------------+
                     |                         |                         |
                     v                         v                         v
       +----------------------------+  +-----------------+  +----------------------------+
       |    Music Source Adapters   |  |   AI Classifier |  |   Database & Storage Layer |
       |    (lib/music-sources/)    |  |    (lib/ai/)    |  |        (lib/db/)           |
       +----------------------------+  +-----------------+  +----------------------------+
       | • YouTubeAdapter (oEmbed)  |  | • Gemini Flash  |  | • MongoDB Atlas (Mongoose) |
       | • SpotifyAdapter (Embed)   |  | • OpenAI        |  | • Resilient Memory Cache   |
       | • Modular Base Interface   |  | • Heuristics    |  | • Pre-seeded Indian Tracks |
       +----------------------------+  +-----------------+  +----------------------------+
```

## 2. Key Architecture Pillars

### A. Dual-Channel Audio Architecture
1. **Music Channel**: Controlled via the official YouTube IFrame Embed API without scraping or unauthorized streaming.
2. **Ambience Channel**: High-performance Web Audio API synthesizer synthesizing pink-noise rain, bubbling kettle simmers, and night crickets directly in the client without external file dependencies.
3. **Independent Volume Controls**: Visitors can adjust Music vs. Ambience balance to taste.

### B. Dynamic Content Pipeline (Zero Redeployment)
- Song metadata, moods, visual scenes, and poetry are stored in MongoDB.
- Adding a song via `/admin` automatically triggers source validation, oEmbed extraction, and AI classification.
- Once the admin clicks **Approve**, the song is saved and immediately reflected across the website without code changes or server redeployments.

### C. Graceful Offline Fallback
- If `MONGODB_URI` or AI API keys are not present in `.env.local`, the repository automatically activates its in-memory store pre-populated with curated Indian classics, ensuring uninterrupted demonstration and development out of the box.
