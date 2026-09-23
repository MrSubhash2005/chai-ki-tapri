import { MusicSourceAdapter, SongMetadata } from "./types";

export class YouTubeAdapter implements MusicSourceAdapter {
  readonly sourceType = "youtube" as const;

  validateUrl(url: string): boolean {
    if (!url) return false;
    const trimmed = url.trim();
    return (
      trimmed.includes("youtube.com/watch") ||
      trimmed.includes("youtu.be/") ||
      trimmed.includes("youtube.com/shorts/") ||
      trimmed.includes("music.youtube.com/watch") ||
      trimmed.includes("youtube.com/embed/")
    );
  }

  getSourceId(url: string): string | null {
    if (!url) return null;
    const trimmed = url.trim();

    // youtu.be/VIDEO_ID
    const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
    if (shortMatch) return shortMatch[1];

    // youtube.com/watch?v=VIDEO_ID or music.youtube.com/watch?v=VIDEO_ID
    const queryMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
    if (queryMatch) return queryMatch[1];

    // youtube.com/shorts/VIDEO_ID
    const shortsMatch = trimmed.match(/\/shorts\/([a-zA-Z0-9_-]{11})/);
    if (shortsMatch) return shortsMatch[1];

    // youtube.com/embed/VIDEO_ID
    const embedMatch = trimmed.match(/\/embed\/([a-zA-Z0-9_-]{11})/);
    if (embedMatch) return embedMatch[1];

    return null;
  }

  getEmbedUrl(sourceId: string): string {
    return `https://www.youtube.com/embed/${sourceId}?enablejsapi=1&autoplay=1&origin=${
      encodeURIComponent(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000")
    }`;
  }

  async getMetadata(url: string): Promise<SongMetadata> {
    const sourceId = this.getSourceId(url);
    if (!sourceId) {
      throw new Error("Invalid YouTube URL. Video ID not found.");
    }

    let rawTitle = "Unknown Song";
    let artist = "Various Artists";

    try {
      // Use YouTube official public oEmbed
      const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${sourceId}&format=json`;
      const res = await fetch(oembedUrl, {
        headers: { "User-Agent": "ChaiKiTapri/1.0" },
      });
      if (res.ok) {
        const data = await res.json();
        rawTitle = data.title || rawTitle;
        artist = data.author_name || artist;
      }
    } catch (e) {
      console.warn("YouTube oEmbed fetch failed, using fallback parsing:", e);
    }

    // Clean up title: e.g. "Song Name (Full Video) | Singer | Movie"
    let cleanTitle = rawTitle;
    if (cleanTitle.includes("-")) {
      const parts = cleanTitle.split("-");
      cleanTitle = parts[0].trim();
      if (parts[1]) {
        artist = parts[1].replace(/Official.*/i, "").replace(/Video.*/i, "").trim();
      }
    } else if (cleanTitle.includes("|")) {
      const parts = cleanTitle.split("|");
      cleanTitle = parts[0].trim();
      if (parts[1]) {
        artist = parts[1].replace(/Official.*/i, "").replace(/Video.*/i, "").trim();
      }
    }

    cleanTitle = cleanTitle
      .replace(/\(Official Video\)/gi, "")
      .replace(/\[Official Video\]/gi, "")
      .replace(/\(Lyrical\)/gi, "")
      .replace(/\(HD\)/gi, "")
      .trim();

    return {
      title: cleanTitle || "Nostalgic Tapri Track",
      artist: artist || "Desi Artist",
      thumbnailUrl: `https://img.youtube.com/vi/${sourceId}/hqdefault.jpg`,
      sourceType: "youtube",
      sourceId,
      sourceUrl: `https://www.youtube.com/watch?v=${sourceId}`,
      embedUrl: this.getEmbedUrl(sourceId),
      duration: 0,
    };
  }
}
