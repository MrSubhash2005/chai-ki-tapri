import mongoose from "mongoose";
import * as dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";
import { spawn, ChildProcess } from "child_process";

dotenv.config({ path: ".env.local" });

import { AdminUser } from "../models/AdminUser";
import { Song } from "../models/Song";
import { hashPassword } from "../lib/auth/jwt";
import { YouTubeAdapter } from "../lib/music-sources/youtube";
import { SpotifyAdapter } from "../lib/music-sources/spotify";

const PORT = 3098;
const BASE_URL = `http://127.0.0.1:${PORT}`;

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function waitForServer(url: string, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/api/settings/public`);
      if (res.ok) return;
    } catch {
      // Wait for boot
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Timed out waiting for Next.js server to start");
}

function startNextServer(): ChildProcess {
  const proc = spawn(
    process.platform === "win32" ? "npx.cmd" : "npx",
    ["next", "start", "-p", String(PORT), "-H", "127.0.0.1"],
    {
      cwd: process.cwd(),
      stdio: "ignore",
      shell: process.platform === "win32",
    }
  );
  return proc;
}

async function stopServer(proc: ChildProcess | null) {
  if (!proc || !proc.pid) return;
  if (process.platform === "win32") {
    spawn("taskkill", ["/pid", String(proc.pid), "/f", "/t"], { stdio: "ignore" });
  } else {
    proc.kill("SIGTERM");
  }
  await new Promise((r) => setTimeout(r, 800));
}

async function checkNoSecretsInClientBundle() {
  const staticDir = path.join(process.cwd(), ".next", "static");
  const sensitiveValues = [
    process.env.MONGODB_URI,
    process.env.AUTH_SECRET,
    process.env.GEMINI_API_KEY,
    process.env.OPENAI_API_KEY,
  ].filter((v): v is string => Boolean(v && v.length >= 8));

  async function scanDir(dir: string) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await scanDir(full);
      } else if (entry.name.endsWith(".js")) {
        const content = await fs.readFile(full, "utf8");
        for (const secret of sensitiveValues) {
          if (content.includes(secret)) {
            throw new Error(`SECURITY VIOLATION: Secret leaked in client bundle ${full}`);
          }
        }
        if (content.includes("MONGODB_URI")) {
          throw new Error(`SECURITY VIOLATION: MONGODB_URI identifier referenced in client bundle ${full}`);
        }
      }
    }
  }

  await scanDir(staticDir);
  console.log("   ✓ Zero server secrets or MONGODB_URI references in .next/static client bundles.");
}

async function main() {
  const uri = process.env.MONGODB_URI;
  assert(Boolean(uri), "MONGODB_URI must be configured in .env.local");

  console.log("1. Checking client bundles for exposed secrets...");
  await checkNoSecretsInClientBundle();

  console.log("2. Checking YouTube & Spotify embed URLs (no forced autoplay)...");
  const yt = new YouTubeAdapter();
  const sp = new SpotifyAdapter();
  const ytEmbed = yt.getEmbedUrl("0k571vYwEHQ");
  assert(ytEmbed.includes("autoplay=0"), `Expected autoplay=0 in YT embed, got ${ytEmbed}`);
  assert(ytEmbed.includes("enablejsapi=1"), "Expected enablejsapi=1 in YT embed");
  const spEmbed = sp.getEmbedUrl("4cOdK2wGLETKBW3PvgPWqT");
  assert(spEmbed.includes("open.spotify.com/embed/track/"), "Expected official Spotify embed URL");
  console.log("   ✓ YouTube & Spotify adapters verified.");

  await mongoose.connect(uri!);

  const testEmail = "predeploy_verify@chaikitapri.in";
  const testUsername = "predeploy_verify";
  const testPass = "PreDeploy2026!";

  await AdminUser.deleteOne({ email: testEmail });
  await AdminUser.create({
    name: "PreDeploy Verifier",
    username: testUsername,
    email: testEmail,
    passwordHash: await hashPassword(testPass),
    role: "superadmin",
    tokenVersion: 0,
  });

  // Snapshot existing songs so we can safely test an EMPTY songs collection!
  const originalSongs = await Song.find({}).lean();
  let server1: ChildProcess | null = null;
  let server2: ChildProcess | null = null;
  let createdSongId: string | null = null;

  try {
    console.log("3. Starting Server Instance #1...");
    server1 = startNextServer();
    await waitForServer(BASE_URL);

    // Test EMPTY song database
    console.log("4. Testing website with EMPTY song database (0 songs in MongoDB)...");
    await Song.deleteMany({});
    const rEmptyApi = await fetch(`${BASE_URL}/api/songs?status=active`);
    assert(rEmptyApi.status === 200, `Expected 200 on empty /api/songs, got ${rEmptyApi.status}`);
    const cacheHeader = rEmptyApi.headers.get("cache-control") || "";
    assert(cacheHeader.includes("no-store"), `Expected Cache-Control no-store, got ${cacheHeader}`);
    const dEmptyApi = await rEmptyApi.json();
    assert(dEmptyApi.count === 0 && Array.isArray(dEmptyApi.songs) && dEmptyApi.songs.length === 0, "Expected 0 songs when DB empty");

    const rEmptyHome = await fetch(`${BASE_URL}/`);
    assert(rEmptyHome.status === 200, `Expected 200 on homepage with empty DB, got ${rEmptyHome.status}`);
    console.log("   ✓ Empty-database homepage and API verified (0 errors, no-store headers active).");

    // Test Admin Login + Add Song while Server #1 is running
    console.log("5. Logging into Admin and adding a persistent song to MongoDB...");
    const rUnauth = await fetch(`${BASE_URL}/admin`, { redirect: "manual" });
    assert(rUnauth.status === 307 || rUnauth.status === 302, "Expected /admin redirect when unauthenticated");

    const rLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: testUsername, password: testPass }),
    });
    assert(rLogin.status === 200, "Admin login failed");
    const cookie = (rLogin.headers.get("set-cookie") || "").split(";")[0];

    const rAdd = await fetch(`${BASE_URL}/api/songs`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({
        title: "PreDeploy Restart Persistence Song",
        artist: "Kishore Kumar",
        sourceType: "youtube",
        sourceUrl: "https://www.youtube.com/watch?v=0k571vYwEHQ",
        sourceId: "0k571vYwEHQ",
        duration: 326,
        moods: ["all", "romantic"],
        sceneId: "main-tapri",
        status: "active",
      }),
    });
    assert(rAdd.status === 201, "Failed to add song via Admin API");
    const dAdd = await rAdd.json();
    createdSongId = dAdd.song._id;

    // Verify immediately visible without restart or redeploy
    const rLiveBeforeRestart = await fetch(`${BASE_URL}/api/songs?status=active`);
    const dLiveBeforeRestart = await rLiveBeforeRestart.json();
    assert(
      dLiveBeforeRestart.songs.some((s: any) => s._id === createdSongId),
      "Added song should appear immediately on live API"
    );
    console.log("   ✓ Song added and immediately available without redeployment.");

    // Simulate Server Restart!
    console.log("6. Restarting Next.js Server (stopping Instance #1, starting Instance #2)...");
    await stopServer(server1);
    server1 = null;

    server2 = startNextServer();
    await waitForServer(BASE_URL);

    // Verify song STILL exists after server restart
    const rAfterRestart = await fetch(`${BASE_URL}/api/songs?status=active`);
    const dAfterRestart = await rAfterRestart.json();
    assert(
      dAfterRestart.songs.some((s: any) => s._id === createdSongId),
      "Song MUST persist in MongoDB across server restart!"
    );

    // Verify session still valid after restart & logout works
    const rMe = await fetch(`${BASE_URL}/api/auth/me`, { headers: { Cookie: cookie } });
    assert(rMe.status === 200, "Admin session should remain valid across restart");
    const rLogout = await fetch(`${BASE_URL}/api/auth/logout`, {
      method: "POST",
      headers: { Cookie: cookie },
    });
    assert(rLogout.status === 200, "Logout failed");
    console.log("   ✓ Song, session, and MongoDB state verified across full server restart!");

    console.log("\n🎉 === ALL PRE-DEPLOYMENT VERIFICATION CHECKS PASSED! ===");
  } finally {
    await stopServer(server1);
    await stopServer(server2);

    // Restore original songs cleanly and remove test song + test admin
    await Song.deleteMany({});
    if (originalSongs.length > 0) {
      const toRestore = originalSongs.map(({ __v, ...rest }: any) => rest);
      await Song.insertMany(toRestore);
    }
    await AdminUser.deleteOne({ email: testEmail });
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error("❌ Pre-Deployment Verification Failed:", err);
  process.exit(1);
});
