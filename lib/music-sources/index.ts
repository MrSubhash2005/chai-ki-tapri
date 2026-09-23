import { MusicSourceAdapter } from "./types";
import { YouTubeAdapter } from "./youtube";
import { SpotifyAdapter } from "./spotify";

const adapters: MusicSourceAdapter[] = [
  new YouTubeAdapter(),
  new SpotifyAdapter(),
];

export function detectAndGetAdapter(url: string): MusicSourceAdapter {
  if (!url || typeof url !== "string") {
    throw new Error("कृपया एक वैध म्यूज़िक लिंक दर्ज करें (Please provide a valid music URL)");
  }

  const trimmed = url.trim();
  const matched = adapters.find((adapter) => adapter.validateUrl(trimmed));

  if (!matched) {
    throw new Error(
      "अनसमर्थित स्रोत (Unsupported music platform). Please provide a valid YouTube (watch/share/shorts) or Spotify Track URL."
    );
  }

  return matched;
}

export * from "./types";
export * from "./youtube";
export * from "./spotify";
