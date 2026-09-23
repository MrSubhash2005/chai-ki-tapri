# ☕ Chai Ki Tapri — REST API Documentation

All endpoints return JSON responses.

---

## Public Endpoints

### 1. `GET /api/songs`
List active songs.
- **Query Params**:
  - `mood` (optional): Filter by mood slug (e.g. `baarish`, `romantic`, `2-am`)
  - `sceneId` (optional): Filter by scene slug
  - `search` (optional): Free-text search on title, artist, or tags
  - `status` (optional, default `active`): `active` or `draft`
- **Response**: `{ success: true, count: number, songs: Song[] }`

### 2. `GET /api/moods`
Fetch all active moods sorted by display order.
- **Response**: `{ success: true, count: number, moods: Mood[] }`

### 3. `GET /api/scenes`
Fetch all configured tapri visual scenes with lighting and rain parameters.
- **Response**: `{ success: true, count: number, scenes: Scene[] }`

### 4. `GET /api/shayari`
Fetch shayari quotes.
- **Query Params**:
  - `mood` (optional): Filter by mood
  - `random` (optional, boolean): If `true`, returns a single random shayari
- **Response**: `{ success: true, shayari: Shayari | Shayari[] }`

### 5. `POST /api/suggestions`
Submit a song suggestion.
- **Body**: `{ url: string, songName?: string, mood?: string, message?: string }`
- **Response**: `{ success: true, message: string, data: SongSuggestion }`

### 6. `POST /api/feedback`
Submit visitor feedback ("Chai Pe Charcha").
- **Body**: `{ name?: string, email?: string, rating?: number, message: string }`
- **Response**: `{ success: true, message: string, data: Feedback }`

---

## Admin Endpoints (Protected by JWT Cookie)

### 7. `POST /api/auth/login`
Admin authentication.
- **Body**: `{ email: string, password: string }`
- **Sets**: HTTP-only cookie `tapri_admin_token`

### 8. `POST /api/admin/analyze-song`
Auto-detects platform (YouTube / Spotify), fetches oEmbed metadata, and runs AI classification.
- **Body**: `{ url: string }`
- **Response**:
  ```json
  {
    "success": true,
    "platform": "youtube",
    "metadata": { "title": "...", "artist": "...", "thumbnailUrl": "..." },
    "suggestions": {
      "moods": ["all", "romantic"],
      "era": "90s",
      "energy": "low",
      "sceneId": "scene-main-tapri",
      "tags": ["..."],
      "shayari": "..."
    }
  }
  ```

### 9. `POST /api/songs`
Add a new approved song to the catalogue.
- **Body**: Complete song object.

### 10. `PUT /api/songs/[id]`
Update song metadata, assigned moods, scene, or status.

### 11. `DELETE /api/songs/[id]`
Remove a song from the catalogue.
