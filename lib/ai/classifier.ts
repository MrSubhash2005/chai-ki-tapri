import { AISongAnalysisResult, AIProvider } from "./types";
import { GeminiProvider } from "./gemini";
import { OpenAIProvider } from "./openai";

export function getHeuristicAnalysis(songInfo: {
  title: string;
  artist: string;
  album?: string;
}): AISongAnalysisResult {
  const text = `${songInfo.title} ${songInfo.artist} ${songInfo.album || ""}`.toLowerCase();

  const moods: { name: string; confidence: number }[] = [{ name: "all", confidence: 1.0 }];
  let recommendedScene = "main-tapri";
  let era = "90s";
  let energy: "low" | "medium" | "high" = "low";
  const tags: string[] = ["tapri-classic"];

  if (text.includes("baarish") || text.includes("saawan") || text.includes("rain") || text.includes("rimjhim") || text.includes("badal")) {
    moods.push({ name: "baarish", confidence: 0.95 });
    recommendedScene = "baarish-tapri";
    tags.push("monsoon", "chai-baarish");
  }

  if (text.includes("dil") || text.includes("pyar") || text.includes("ishq") || text.includes("mohabbat") || text.includes("love") || text.includes("deewana") || text.includes("pehla")) {
    moods.push({ name: "romantic", confidence: 0.92 });
    tags.push("love", "ehsaas");
  }

  if (text.includes("raat") || text.includes("shaam") || text.includes("khamoshi") || text.includes("jagjit") || text.includes("ghazal") || text.includes("2 am")) {
    moods.push({ name: "2-am", confidence: 0.88 });
    moods.push({ name: "chill", confidence: 0.85 });
    recommendedScene = "night-2am";
    energy = "low";
    tags.push("sukoon", "late-night");
  }

  if (text.includes("kishore") || text.includes("rafi") || text.includes("mukesh") || text.includes("lata") || text.includes("burman") || text.includes("pancham")) {
    moods.push({ name: "yadein", confidence: 0.94 });
    moods.push({ name: "90s", confidence: 0.85 });
    tags.push("golden-era", "retro-radio");
  }

  if (text.includes("bhojpuri") || text.includes("banaras") || text.includes("pan") || text.includes("desi") || text.includes("dholak")) {
    moods.push({ name: "desi-vibes", confidence: 0.9 });
    moods.push({ name: "bhojpuri", confidence: 0.85 });
    recommendedScene = "desi-vibes";
    energy = "high";
    tags.push("desi", "energy");
  }

  if (moods.length === 1) {
    moods.push({ name: "chill", confidence: 0.8 });
    moods.push({ name: "yadein", confidence: 0.75 });
  }

  return {
    moods,
    language: "Hindi",
    era,
    energy,
    recommendedScene,
    tags,
    shayariSuggestion: "कुछ गाने कानों से होकर सीधे यादों तक जाते हैं।",
    providerUsed: "heuristic-fallback",
    summary: "AI thodi der se chai pee raha hai ☕ (Tapri Heuristic active)",
  };
}

export async function analyzeSongWithAI(songInfo: {
  title: string;
  artist: string;
  album?: string;
}): Promise<AISongAnalysisResult> {
  const providerType = (process.env.AI_PROVIDER || "gemini").toLowerCase();

  try {
    let provider: AIProvider | null = null;

    if (providerType === "openai" && process.env.OPENAI_API_KEY) {
      provider = new OpenAIProvider();
    } else if (process.env.GEMINI_API_KEY) {
      provider = new GeminiProvider();
    }

    if (provider) {
      return await provider.analyzeSong(songInfo);
    }
  } catch (error: any) {
    console.warn("AI analysis failed or timed out:", error.message);
  }

  // Graceful fallback to heuristic analysis
  return getHeuristicAnalysis(songInfo);
}
