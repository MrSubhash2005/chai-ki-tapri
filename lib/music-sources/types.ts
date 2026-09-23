export interface SongMetadata {
  title: string;
  artist: string;
  album?: string;
  thumbnailUrl: string;
  duration?: number;
  sourceType: "youtube" | "spotify" | "audio";
  sourceId: string;
  sourceUrl: string;
  embedUrl: string;
}

export interface MusicSourceAdapter {
  readonly sourceType: "youtube" | "spotify" | "audio";
  validateUrl(url: string): boolean;
  getSourceId(url: string): string | null;
  getMetadata(url: string): Promise<SongMetadata>;
  getEmbedUrl(sourceId: string): string;
}
