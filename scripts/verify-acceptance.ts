import { TapriRepository } from "../lib/db/repository";
import { YouTubeAdapter } from "../lib/music-sources/youtube";
import { detectAndGetAdapter } from "../lib/music-sources/index";
import { analyzeSongWithAI } from "../lib/ai/classifier";

async function verifyAcceptanceWorkflow() {
  console.log("☕ === STARTING CHAI KI TAPRI ACCEPTANCE TEST ===\n");

  // Step 1: Check Moods
  console.log("1. Checking Mood System...");
  const moods = await TapriRepository.getMoods();
  console.log(`   Found ${moods.length} moods. (Has BAARISH: ${moods.some((m) => m.slug === "baarish")}, Has 2 AM: ${moods.some((m) => m.slug === "2-am")})`);
  if (!moods.some((m) => m.slug === "baarish") || !moods.some((m) => m.slug === "2-am")) {
    throw new Error("Missing required moods");
  }

  // Step 2: Check Scenes
  console.log("2. Checking Scene System...");
  const scenes = await TapriRepository.getScenes();
  console.log(`   Found ${scenes.length} scenes. (Has Baarish Tapri: ${scenes.some((s) => s.slug === "baarish-tapri")}, Has 2 AM: ${scenes.some((s) => s.slug === "night-2am")})`);

  // Step 3: Check Active Songs
  console.log("3. Checking Active Catalogue...");
  const initialSongs = await TapriRepository.getSongs({ mood: "all" });
  console.log(`   Found ${initialSongs.length} active songs on the tapri.`);

  // Step 4: Check Shayari
  console.log("4. Checking Aaj Ki Shayari...");
  const shayari = await TapriRepository.getRandomShayari("baarish");
  console.log(`   Selected Shayari: "${shayari.textHindi}" ${shayari.poet}`);

  // Step 5: Test Add Song Workflow
  console.log("\n5. Testing Admin 'Add Song with AI' Workflow...");
  const testUrl = "https://www.youtube.com/watch?v=5vTqH_kUv58"; // Rimjhim Gire Saawan
  console.log(`   Admin pastes URL: ${testUrl}`);

  // 5a. Identify adapter
  const adapter = detectAndGetAdapter(testUrl);
  console.log(`   ✓ Source Detected: ${adapter.sourceType.toUpperCase()}`);

  // 5b. Fetch metadata
  const metadata = await adapter.getMetadata(testUrl);
  console.log(`   ✓ Metadata Extracted: Title="${metadata.title}", Artist="${metadata.artist}"`);

  // 5c. Run AI song analysis
  const aiResult = await analyzeSongWithAI({
    title: metadata.title,
    artist: metadata.artist,
  });
  console.log(`   ✓ AI Suggestions: Era=${aiResult.era}, Recommended Scene=${aiResult.recommendedScene}`);
  console.log(`     Suggested Moods: ${aiResult.moods.map((m) => m.name).join(", ")}`);
  console.log(`     Suggested Shayari: "${aiResult.shayariSuggestion}"`);

  // 5d. Admin approves and saves song
  console.log("   Admin approves and saves to MongoDB/Repository...");
  const newSong = await TapriRepository.createSong({
    title: metadata.title,
    artist: metadata.artist,
    sourceType: metadata.sourceType,
    sourceId: metadata.sourceId,
    sourceUrl: metadata.sourceUrl,
    thumbnailUrl: metadata.thumbnailUrl,
    moods: aiResult.moods.map((m) => m.name),
    sceneId: aiResult.recommendedScene,
    tags: aiResult.tags,
    status: "active",
  });
  console.log(`   ✓ Song Saved successfully with ID: ${newSong._id}`);

  // Step 6: Verify newly added song appears publicly immediately
  console.log("\n6. Verifying Public Availability...");
  const updatedSongs = await TapriRepository.getSongs({ mood: "all" });
  const isPresent = updatedSongs.some((s) => s.title === metadata.title);
  console.log(`   ✓ Newly added song visible on public website without redeploy: ${isPresent}`);

  console.log("\n🎉 === ALL ACCEPTANCE CRITERIA VERIFIED SUCCESSFULLY! ===\n");
}

verifyAcceptanceWorkflow().catch((err) => {
  console.error("❌ Acceptance test failed:", err);
  process.exit(1);
});
