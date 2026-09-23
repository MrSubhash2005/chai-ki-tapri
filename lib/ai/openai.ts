import OpenAI from "openai";
import { AIProvider, AISongAnalysisResult } from "./types";

export class OpenAIProvider implements AIProvider {
  name = "openai";

  async analyzeSong(songInfo: {
    title: string;
    artist: string;
    album?: string;
  }): Promise<AISongAnalysisResult> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not configured");
    }

    const openai = new OpenAI({ apiKey });

    const prompt = `Analyze this Indian song for "CHAI KI TAPRI":
Title: "${songInfo.title}"
Artist: "${songInfo.artist}"
Album: "${songInfo.album || 'Unknown'}"

Available Moods: "all", "baarish", "romantic", "chill", "yadein", "desi-vibes", "2-am", "90s", "2000s", "bhojpuri".
Available Scenes: "main-tapri", "baarish-tapri", "desi-vibes", "night-2am", "morning-tapri".

Respond in JSON format:
{
  "moods": [{ "name": "romantic", "confidence": 0.9 }],
  "language": "Hindi",
  "era": "90s",
  "energy": "low",
  "recommendedScene": "baarish-tapri",
  "tags": ["nostalgia", "love"],
  "shayariSuggestion": "2 lines of soulful Hindi shayari"
}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const text = completion.choices[0]?.message?.content || "{}";
    const parsed = JSON.parse(text);

    return {
      moods: parsed.moods || [{ name: "all", confidence: 1 }],
      language: parsed.language || "Hindi",
      era: parsed.era || "90s",
      energy: parsed.energy || "low",
      recommendedScene: parsed.recommendedScene || "main-tapri",
      tags: parsed.tags || ["tapri"],
      shayariSuggestion: parsed.shayariSuggestion || "कुछ गाने कानों से होकर सीधे यादों तक जाते हैं।",
      providerUsed: "openai",
      summary: `Analyzed by OpenAI: ${parsed.era || 'Retro'}`,
    };
  }
}
