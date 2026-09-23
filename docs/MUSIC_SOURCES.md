# 🎵 Music Source Compliance & Architecture

## Legal & Copyright Principles

CHAI KI TAPRI is designed strictly as a metadata and embed-driven player.
1. **No Music Downloads**: The application does **not** download, extract, scrape, or convert audio files from YouTube, Spotify, or any other platform.
2. **No Copyrighted MP3 Storage**: Commercial audio files are never stored on the server or in MongoDB.
3. **Official Embeds**: Playback is routed exclusively through official platform mechanisms (e.g. YouTube IFrame Embed API).
4. **Attribution & Rights**: Songs remain hosted on their original rights-holders' YouTube/Spotify channels. All advertising and monetization revenue goes to the respective content owners on those platforms.

---

## Modular Adapter Architecture (`lib/music-sources/`)

All music sources implement the unified `MusicSourceAdapter` interface:

```typescript
export interface MusicSourceAdapter {
  readonly sourceType: "youtube" | "spotify" | "audio";
  validateUrl(url: string): boolean;
  getSourceId(url: string): string | null;
  getMetadata(url: string): Promise<SongMetadata>;
  getEmbedUrl(sourceId: string): string;
}
```

### Adding a New Source Adapter
To support an additional platform (e.g., SoundCloud):
1. Create `lib/music-sources/soundcloud.ts` implementing `MusicSourceAdapter`.
2. Register it in `adapters` inside `lib/music-sources/index.ts`.
3. The rest of the application will automatically detect, validate, and play tracks from that source without modifying UI components.
