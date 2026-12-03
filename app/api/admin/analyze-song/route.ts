import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/jwt";
import { detectAndGetAdapter } from "@/lib/music-sources";
import { analyzeSongWithAI } from "@/lib/ai/classifier";

export async function POST(req: NextRequest) {
  try {
    const { errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const { url } = await req.json();
    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { success: false, error: "कृपया गाने का लिंक दें (URL is required)" },
        { status: 400 }
      );
    }

    const adapter = detectAndGetAdapter(url);
    const platform = adapter.sourceType;
    const metadata = await adapter.getMetadata(url);

    const aiAnalysis = await analyzeSongWithAI({
      title: metadata.title,
      artist: metadata.artist,
      album: metadata.album,
    });

    const suggestedMoodSlugs = aiAnalysis.moods.map((m) => m.name.toLowerCase());
    if (!suggestedMoodSlugs.includes("all")) {
      suggestedMoodSlugs.unshift("all");
    }

    return NextResponse.json({
      success: true,
      platform,
      metadata: {
        title: metadata.title,
        artist: metadata.artist,
        album: metadata.album || "",
        thumbnailUrl: metadata.thumbnailUrl,
        duration: metadata.duration || 0,
        sourceType: metadata.sourceType,
        sourceId: metadata.sourceId,
        sourceUrl: metadata.sourceUrl,
      },
      suggestions: {
        moods: suggestedMoodSlugs,
        language: aiAnalysis.language,
        era: aiAnalysis.era,
        energy: aiAnalysis.energy,
        sceneId: aiAnalysis.recommendedScene,
        tags: aiAnalysis.tags,
        shayari: aiAnalysis.shayariSuggestion,
        providerUsed: aiAnalysis.providerUsed,
        summary: aiAnalysis.summary,
      },
    });
  } catch (error: any) {
    console.error("Error in /api/admin/analyze-song:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to analyze song link.",
      },
      { status: 400 }
    );
  }
}
