import { describe, it, expect } from "vitest";
import { YouTubeAdapter } from "../lib/music-sources/youtube";
import { SpotifyAdapter } from "../lib/music-sources/spotify";
import { detectAndGetAdapter } from "../lib/music-sources/index";
import { getHeuristicAnalysis } from "../lib/ai/classifier";

describe("Music Source Adapters", () => {
  const youtube = new YouTubeAdapter();
  const spotify = new SpotifyAdapter();

  it("should validate YouTube watch URLs correctly", () => {
    expect(youtube.validateUrl("https://www.youtube.com/watch?v=0k571vYwEHQ")).toBe(true);
    expect(youtube.getSourceId("https://www.youtube.com/watch?v=0k571vYwEHQ")).toBe("0k571vYwEHQ");
  });

  it("should validate youtu.be short URLs correctly", () => {
    expect(youtube.validateUrl("https://youtu.be/5vTqH_kUv58")).toBe(true);
    expect(youtube.getSourceId("https://youtu.be/5vTqH_kUv58")).toBe("5vTqH_kUv58");
  });

  it("should validate Spotify track URLs correctly", () => {
    expect(spotify.validateUrl("https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT")).toBe(true);
    expect(spotify.getSourceId("https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT")).toBe("4cOdK2wGLETKBW3PvgPWqT");
  });

  it("should detect adapter from URL dynamically", () => {
    const ytAdapter = detectAndGetAdapter("https://www.youtube.com/watch?v=mD0eU3_r-xI");
    expect(ytAdapter.sourceType).toBe("youtube");

    const spAdapter = detectAndGetAdapter("https://open.spotify.com/track/abc12345");
    expect(spAdapter.sourceType).toBe("spotify");
  });

  it("should throw error for unsupported URLs", () => {
    expect(() => detectAndGetAdapter("https://example.com/audio.mp3")).toThrow();
  });
});

describe("AI Song Classifier & Heuristic Fallback", () => {
  it("should classify rain songs into Baarish mood and scene", () => {
    const analysis = getHeuristicAnalysis({
      title: "Rimjhim Gire Saawan",
      artist: "Kishore Kumar",
      album: "Manzil",
    });

    expect(analysis.moods.some((m) => m.name === "baarish")).toBe(true);
    expect(analysis.recommendedScene).toBe("baarish-tapri");
    expect(analysis.tags).toContain("monsoon");
  });

  it("should classify romantic songs with high confidence", () => {
    const analysis = getHeuristicAnalysis({
      title: "Pehla Nasha Pehla Khumaar",
      artist: "Udit Narayan",
      album: "Jo Jeeta Wohi Sikandar",
    });

    expect(analysis.moods.some((m) => m.name === "romantic")).toBe(true);
  });

  it("should classify late night ghazals into 2 AM sukoon", () => {
    const analysis = getHeuristicAnalysis({
      title: "Woh Shaam Kuch Ajeeb Thi",
      artist: "Kishore Kumar",
    });

    expect(analysis.moods.some((m) => m.name === "2-am")).toBe(true);
    expect(analysis.recommendedScene).toBe("night-2am");
  });
});
