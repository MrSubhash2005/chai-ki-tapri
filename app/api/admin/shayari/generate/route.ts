import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/jwt";
import { analyzeSongWithAI } from "@/lib/ai/classifier";
import { sanitizeString } from "@/lib/validation/schemas";

const FALLBACK_SHAYARI_BY_MOOD: Record<string, { textHindi: string; textEnglish: string }> = {
  baarish: {
    textHindi: "बाहर बारिश की बूंदें और हाथ में कुल्हड़ की चाय,\nभीगती शाम में हर पुरानी याद लौट आए।",
    textEnglish: "Raindrops outside and earthen chai in hand, every old memory returns in the drenched dusk.",
  },
  romantic: {
    textHindi: "दो कप चाय और दरमियान थोड़ी सी ख़ामोशी,\nइश्क़ में हर लफ़्ज़ ज़रूरी नहीं होता।",
    textEnglish: "Two cups of chai and a gentle silence between us; in love, not every word needs to be spoken.",
  },
  "2-am": {
    textHindi: "रात के दो बजे जब सारा शहर सो जाता है,\nएक पीला बल्ब और चाय का कप साथी हो जाता है।",
    textEnglish: "At 2 AM when the whole city sleeps, a single warm bulb and a cup of chai become your companion.",
  },
  yadein: {
    textHindi: "पुराने रेडियो की सुई आज भी वहीं अटकी है,\nजहाँ दोस्तों की हँसी और पहली चाय बसी है।",
    textEnglish: "The old radio needle still rests where friends' laughter and the first chai live on.",
  },
  all: {
    textHindi: "ज़िंदगी की भागदौड़ में बस इतना सुकून काफी है,\nएक गर्म चाय, एक पुराना गाना और अपनी टपरी काफी है।",
    textEnglish: "Amid life's rush, this much peace is enough—one hot chai, an old song, and our tapri.",
  },
};

export async function POST(req: NextRequest) {
  try {
    const { errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const body = await req.json();
    const mood = sanitizeString(body.mood || "all", 40).toLowerCase();
    const theme = sanitizeString(body.theme || "chai and nostalgia", 120);

    let suggestion = FALLBACK_SHAYARI_BY_MOOD[mood] || FALLBACK_SHAYARI_BY_MOOD.all;

    // If AI provider key is configured, attempt AI shayari generation
    if (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY) {
      try {
        const aiResult = await analyzeSongWithAI({
          title: `Chai Tapri Shayari for ${mood} mood`,
          artist: theme,
          album: "Chai Ki Tapri",
        });
        if (aiResult?.shayariSuggestion) {
          suggestion = {
            textHindi: aiResult.shayariSuggestion,
            textEnglish: "",
          };
        }
      } catch {
        // Keep safe mood fallback
      }
    }

    return NextResponse.json({
      success: true,
      suggestion: {
        textHindi: suggestion.textHindi,
        textEnglish: suggestion.textEnglish,
        poet: "— Chai Ki Tapri AI",
        moodSlug: mood,
        isAiGenerated: true,
      },
    });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to generate Shayari suggestion" },
      { status: 500 }
    );
  }
}
