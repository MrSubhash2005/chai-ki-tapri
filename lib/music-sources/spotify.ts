import { MusicSourceAdapter, SongMetadata } from "./types";

export class SpotifyAdapter implements MusicSourceAdapter {
  readonly sourceType = "spotify" as const;

  validateUrl(url: string): boolean {
    if (!url) return false;
    return url.includes("open.spotify.com/track/");
  }

  getSourceId(url: string): string | null {
    if (!url) return null;
    const match = url.match(/track\/([a-zA-Z0-9]+)/);
    return match ? match[1] : null;
  }

  getEmbedUrl(sourceId: string): string {
    return `https://open.spotify.com/embed/track/${sourceId}?utm_source=generator&theme=0`;
  }

  async getMetadata(url: string): Promise<SongMetadata> {
    const sourceId = this.getSourceId(url);
    if (!sourceId) {
      throw new Error("Invalid Spotify Track URL");
    }

    let title = "Spotify Track";
    let artist = "Various Artists";
    let thumbnailUrl = "/scenes/main-tapri.jpg";

    try {
      // Public Spotify oEmbed
      const oembedUrl = `https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`;
      const res = await fetch(oembedUrl);
      if (res.ok) {
        const data = await res.json();
        title = data.title || title;
        thumbnailUrl = data.thumbnail_url || thumbnailUrl;
      }
    } catch (e) {
      console.warn("Spotify oEmbed error:", e);
    }

    return {
      title,
      artist,
      thumbnailUrl,
      sourceType: "spotify",
      sourceId,
      sourceUrl: url,
      embedUrl: this.getEmbedUrl(sourceId),
      duration: 0,
    };
  }
}
