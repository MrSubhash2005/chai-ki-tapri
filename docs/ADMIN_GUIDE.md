# ☕ Admin Guide — CHAI KI TAPRI

## Accessing the Admin Control Room

1. Navigate to `/admin` in your browser.
2. Log in using your admin credentials:
   - Default local demo credentials:
     - **Email**: `admin@chaikitapri.in`
     - **Password**: `Tapri@2026`
   - To create or update an admin in MongoDB Atlas, run:
     ```bash
     npm run create-admin <email> <password> <name>
     ```

---

## Adding a New Song (The 1-Click AI Flow)

1. In the admin dashboard, click **Add Song with AI** (or the sidebar `Add Song` button).
2. Paste any valid **YouTube** URL (watch, shorts, or youtu.be) or **Spotify Track** URL.
3. Click **Analyze Song**:
   - The system detects the platform automatically.
   - Official metadata (title, singer, thumbnail) is retrieved.
   - The AI classifier suggests moods, era, energy level, recommended tapri scene, tags, and custom shayari.
4. **Edit Anything**: You can review and tweak any field, add or remove mood badges, or refine the shayari.
5. Click **Approve & Save Song**:
   - The song is saved immediately to MongoDB.
   - It is instantly live on the website! **No rebuild, no code push, and no redeployment required.**

---

## Managing Existing Songs

- **Search & Filter**: Search by title, artist, or tag. Filter by mood (Baarish, 2 AM, Romantic, etc.) or status.
- **Toggle Visibility**: Toggle between `Active` (visible to visitors) and `Draft` (hidden).
- **Edit Song**: Click the pencil icon to update metadata or assigned scene.
- **Delete Song**: Click the trash icon to remove a song with confirmation.

---

## Reviewing Visitor Suggestions

- Visitors can submit song suggestions from the home page.
- Open the **Suggestions** tab in `/admin`.
- Review suggestions and click **Analyze & Add** to import them into the catalogue seamlessly.
