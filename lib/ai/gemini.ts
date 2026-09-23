import { GoogleGenerativeAI } from "@google/generative-ai";
import { AIProvider, AISongAnalysisResult } from "./types";

export class GeminiProvider implements AIProvider {
  name = "gemini";

  async analyzeSong(songInfo: {
    title: string;
    artist: string;
    album?: string;
  }): Promise<AISongAnalysisResult> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = `You are an expert musicologist of Indian cinema, retro songs, and tapri sukoon vibes.
Analyze the following song for the web experience "CHAI KI TAPRI":
Title: "${songInfo.title}"
Artist: "${songInfo.artist}"
Album: "${songInfo.album || 'Unknown'}"

Available Moods: "all", "baarish", "romantic", "chill", "yadein", "desi-vibes", "2-am", "90s", "2000s", "bhojpuri".
Available Scenes: "main-tapri", "baarish-tapri", "desi-vibes", "night-2am", "morning-tapri".

Return a strictly valid JSON object matching this schema:
{
  "moods": [
    { "name": "mood-slug", "confidence": 0.95 },
    { "name": "mood-slug-2", "confidence": 0.85 }
  ],
  "language": "Hindi",
  "era": "1990s" or "Retro" or "2000s" or "Modern",
  "energy": "low" or "medium" or "high",
  "recommendedScene": "scene-slug",
  "tags": ["tag1", "tag2", "tag3"],
  "shayariSuggestion": "2 lines of soulful poetic Hindi Shayari matching this song vibe"
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = JSON.parse(text);

    return {
      moods: parsed.moods || [{ name: "all", confidence: 1.0 }],
      language: parsed.language || "Hindi",
      era: parsed.era || "90s",
      energy: parsed.energy || "low",
      recommendedScene: parsed.recommendedScene || "main-tapri",
      tags: parsed.tags || ["tapri", "sukoon"],
      shayariSuggestion:
        parsed.shayariSuggestion || "कुछ गाने कानों से होकर सीधे यादों तक जाते हैं।",
      providerUsed: "gemini",
      summary: `Analyzed by Gemini: Era ${parsed.era || 'Retro'}, Energy: ${parsed.energy || 'low'}`,
    };
  }
}
