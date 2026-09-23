export interface AIMoodConfidence {
  name: string;
  confidence: number;
}

export interface AISongAnalysisResult {
  moods: AIMoodConfidence[];
  language: string;
  era: string;
  energy: "low" | "medium" | "high";
  recommendedScene: string;
  tags: string[];
  shayariSuggestion: string;
  providerUsed: string;
  summary?: string;
}

export interface AIProvider {
  name: string;
  analyzeSong(songInfo: {
    title: string;
    artist: string;
    album?: string;
  }): Promise<AISongAnalysisResult>;
}
