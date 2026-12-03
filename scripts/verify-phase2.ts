import mongoose from "mongoose";
import * as dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";

dotenv.config({ path: ".env.local" });

import { AdminUser } from "../models/AdminUser";
import { hashPassword } from "../lib/auth/jwt";

const BASE_URL = process.env.VERIFY_BASE_URL || "http://127.0.0.1:3099";

function assert(cond: boolean, msg: string) {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`);
  }
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI missing in .env.local");
  }

  console.log("☕ Connecting to MongoDB for Phase 2 E2E Verification...");
  await mongoose.connect(uri);

  // Create a dedicated ephemeral verification admin
  const testEmail = "verify_phase2@chaikitapri.in";
  const testUsername = "verify_phase2";
  const pass1 = "VerifyPass123";
  const pass2 = "UpdatedPass456";

  await AdminUser.deleteOne({ email: testEmail });
  await AdminUser.create({
    name: "Phase2 Verifier",
    username: testUsername,
    email: testEmail,
    passwordHash: await hashPassword(pass1),
    role: "superadmin",
    tokenVersion: 0,
  });

  try {
    // 1. Clicking Admin / direct dashboard access without login redirects to /admin/login
    console.log("1 & 4. Verifying unauthenticated /admin redirect to /admin/login...");
    const rAdmin = await fetch(`${BASE_URL}/admin`, { redirect: "manual" });
    assert(rAdmin.status === 307 || rAdmin.status === 302, `Expected redirect, got ${rAdmin.status}`);
    const loc = rAdmin.headers.get("location") || "";
    assert(loc.includes("/admin/login"), `Expected redirect to /admin/login, got ${loc}`);

    // 1b. /admin/login renders 200
    const rLoginPage = await fetch(`${BASE_URL}/admin/login`);
    assert(rLoginPage.status === 200, "Expected /admin/login 200");

    // 5. Direct admin API access without authorization is rejected (401)
    console.log("5. Verifying unauthorized admin API access returns 401...");
    const rUnauthStats = await fetch(`${BASE_URL}/api/admin/stats`);
    assert(rUnauthStats.status === 401, `Expected 401 on /api/admin/stats, got ${rUnauthStats.status}`);
    const rUnauthSettings = await fetch(`${BASE_URL}/api/admin/settings`);
    assert(rUnauthSettings.status === 401, `Expected 401 on /api/admin/settings, got ${rUnauthSettings.status}`);
    const rUnauthHealth = await fetch(`${BASE_URL}/api/admin/health`);
    assert(rUnauthHealth.status === 401, `Expected 401 on /api/admin/health, got ${rUnauthHealth.status}`);

    // 2. Incorrect password is rejected
    console.log("2. Verifying incorrect password rejection...");
    const rBadLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: testUsername, password: "WrongPassword99" }),
    });
    assert(rBadLogin.status === 401, `Expected 401 on wrong password, got ${rBadLogin.status}`);

    // 3. Correct password allows login & sets HTTP-only cookie
    console.log("3. Verifying valid login with username & password...");
    const rGoodLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: testUsername, password: pass1 }),
    });
    assert(rGoodLogin.status === 200, `Expected 200 on valid login, got ${rGoodLogin.status}`);
    const setCookie = rGoodLogin.headers.get("set-cookie") || "";
    assert(setCookie.includes("tapri_admin_token="), "Expected tapri_admin_token cookie");
    assert(setCookie.toLowerCase().includes("httponly"), "Expected HttpOnly cookie flag");
    const cookie1 = setCookie.split(";")[0];

    // Authenticated /admin renders 200
    const rAuthAdmin = await fetch(`${BASE_URL}/admin`, {
      headers: { Cookie: cookie1 },
      redirect: "manual",
    });
    assert(rAuthAdmin.status === 200, `Expected 200 on authenticated /admin, got ${rAuthAdmin.status}`);

    // 16. MongoDB health status is accurate
    console.log("16. Verifying MongoDB health status...");
    const rHealth = await fetch(`${BASE_URL}/api/admin/health`, {
      headers: { Cookie: cookie1 },
    });
    const dHealth = await rHealth.json();
    assert(dHealth.success && dHealth.health.connected === true, "Expected connected MongoDB health");
    assert(Boolean(dHealth.health.databaseName), "Expected databaseName in health check");
    assert(typeof dHealth.health.collections.songs === "number", "Expected collection counts");

    // 8 & 9. Logo upload & website title/tagline update persist in MongoDB & appear on homepage
    console.log("8 & 9. Verifying logo upload, branding update, and homepage reflection...");
    const logoBytes = await fs.readFile(path.join(process.cwd(), "public/branding/tapri-logo.png"));
    const fd = new FormData();
    fd.append("file", new File([logoBytes], "tapri-logo.png", { type: "image/png" }));
    fd.append("category", "logo");
    const rUpload = await fetch(`${BASE_URL}/api/admin/media`, {
      method: "POST",
      headers: { Cookie: cookie1 },
      body: fd,
    });
    const dUpload = await rUpload.json();
    assert(rUpload.status === 201 && dUpload.success, `Upload failed: ${JSON.stringify(dUpload)}`);
    const uploadedLogoUrl = dUpload.asset.url;

    // Fetch uploaded image via /api/uploads/...
    const rImgServe = await fetch(`${BASE_URL}${uploadedLogoUrl}`);
    assert(rImgServe.status === 200, `Expected uploaded image 200, got ${rImgServe.status}`);

    // Update branding temporarily and check /api/settings/public & / HTML title
    const rOrigSettings = await fetch(`${BASE_URL}/api/admin/settings`, {
      headers: { Cookie: cookie1 },
    });
    const origSettings = (await rOrigSettings.json()).settings;

    const rUpdateBrand = await fetch(`${BASE_URL}/api/admin/settings`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: cookie1 },
      body: JSON.stringify({
        siteName: "CHAI KI TAPRI TEST",
        tagline: "Verified tagline in MongoDB",
        branding: { logoUrl: uploadedLogoUrl },
      }),
    });
    assert(rUpdateBrand.status === 200, "Branding update failed");

    const rPubSettings = await fetch(`${BASE_URL}/api/settings/public`);
    const dPubSettings = await rPubSettings.json();
    assert(dPubSettings.settings.siteName === "CHAI KI TAPRI TEST", "Expected updated siteName");
    assert(dPubSettings.settings.branding.logoUrl === uploadedLogoUrl, "Expected updated logoUrl");

    const rHomeHtml = await fetch(`${BASE_URL}/`);
    assert(rHomeHtml.status === 200, "Homepage failed to render");
    const homeHtml = await rHomeHtml.text();
    assert(homeHtml.includes("CHAI KI TAPRI TEST"), "Expected updated title in homepage SSR metadata");

    // Restore original branding with attached tapri-logo.png
    await fetch(`${BASE_URL}/api/admin/settings`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: cookie1 },
      body: JSON.stringify({
        siteName: origSettings.siteName || "CHAI KI TAPRI",
        tagline: origSettings.tagline || "Ek chai. Ek gaana. Aur thoda sa sukoon.",
        branding: {
          ...origSettings.branding,
          logoUrl: "/branding/tapri-logo.png",
          mobileLogoUrl: "/branding/tapri-logo.png",
          footerLogoUrl: "/branding/tapri-logo.png",
        },
      }),
    });
    // Clean up uploaded test asset
    await fetch(`${BASE_URL}/api/admin/media/${dUpload.asset._id}`, {
      method: "DELETE",
      headers: { Cookie: cookie1 },
    });

    // 10 & 11. Adding, editing, and deleting a song persists in MongoDB
    console.log("10 & 11. Verifying song CRUD in MongoDB...");
    const rCreateSong = await fetch(`${BASE_URL}/api/songs`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie1 },
      body: JSON.stringify({
        title: "Phase2 Verification Track",
        artist: "Tapri Ensemble",
        sourceType: "youtube",
        sourceUrl: "https://www.youtube.com/watch?v=0k571vYwEHQ",
        sourceId: "0k571vYwEHQ",
        moods: ["all", "chill"],
        sceneId: "main-tapri",
        status: "active",
      }),
    });
    const dCreateSong = await rCreateSong.json();
    assert(rCreateSong.status === 201 && dCreateSong.success, "Create song failed");
    const testSongId = dCreateSong.song._id;

    const rEditSong = await fetch(`${BASE_URL}/api/songs/${testSongId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: cookie1 },
      body: JSON.stringify({ title: "Phase2 Updated Track", featured: true }),
    });
    const dEditSong = await rEditSong.json();
    assert(rEditSong.status === 200 && dEditSong.song.title === "Phase2 Updated Track", "Edit song failed");

    const rDelSong = await fetch(`${BASE_URL}/api/songs/${testSongId}`, {
      method: "DELETE",
      headers: { Cookie: cookie1 },
    });
    assert(rDelSong.status === 200, "Delete song failed");

    // 12. Adding a mood updates /api/moods dynamically
    console.log("12. Verifying Mood CRUD...");
    const rCreateMood = await fetch(`${BASE_URL}/api/admin/moods`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie1 },
      body: JSON.stringify({
        name: "SAFAR TEST",
        slug: "safar-test",
        displayNameHindi: "सफ़र",
        order: 99,
        active: true,
      }),
    });
    const dCreateMood = await rCreateMood.json();
    assert(rCreateMood.status === 201, "Create mood failed");
    const rPublicMoods = await fetch(`${BASE_URL}/api/moods`);
    const dPublicMoods = await rPublicMoods.json();
    assert(dPublicMoods.moods.some((m: any) => m.slug === "safar-test"), "New mood missing on homepage API");
    await fetch(`${BASE_URL}/api/admin/moods/${dCreateMood.mood._id}`, {
      method: "DELETE",
      headers: { Cookie: cookie1 },
    });

    // 13. Playlist management works
    console.log("13. Verifying Playlist CRUD...");
    const rCreatePl = await fetch(`${BASE_URL}/api/admin/playlists`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie1 },
      body: JSON.stringify({
        name: "Phase2 Test Playlist",
        slug: "phase2-test-playlist",
        isPublic: true,
        featured: true,
      }),
    });
    const dCreatePl = await rCreatePl.json();
    assert(rCreatePl.status === 201, "Create playlist failed");
    const rPublicPls = await fetch(`${BASE_URL}/api/playlists`);
    const dPublicPls = await rPublicPls.json();
    assert(dPublicPls.playlists.some((p: any) => p.slug === "phase2-test-playlist"), "Playlist missing publicly");
    await fetch(`${BASE_URL}/api/admin/playlists/${dCreatePl.playlist._id}`, {
      method: "DELETE",
      headers: { Cookie: cookie1 },
    });

    // 14. Shayari management works
    console.log("14. Verifying Shayari CRUD...");
    const rCreateSh = await fetch(`${BASE_URL}/api/admin/shayari`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie1 },
      body: JSON.stringify({
        textHindi: "टेस्ट शायरी टपरी पर",
        poet: "— Chai Ki Tapri",
        moodSlug: "all",
      }),
    });
    const dCreateSh = await rCreateSh.json();
    assert(rCreateSh.status === 201, "Create shayari failed");
    await fetch(`${BASE_URL}/api/admin/shayari/${dCreateSh.shayari._id}`, {
      method: "DELETE",
      headers: { Cookie: cookie1 },
    });

    // 15. Feedback and suggestions persist
    console.log("15. Verifying Feedback and Suggestions persistence...");
    const rFb = await fetch(`${BASE_URL}/api/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test Visitor", rating: 5, message: "Phase2 E2E check" }),
    });
    const dFb = await rFb.json();
    assert(rFb.status === 201, "Feedback POST failed");
    await fetch(`${BASE_URL}/api/admin/feedback/${dFb.data._id}`, {
      method: "DELETE",
      headers: { Cookie: cookie1 },
    });

    const rSug = await fetch(`${BASE_URL}/api/suggestions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: "https://www.youtube.com/watch?v=0k571vYwEHQ", songName: "Test Sug" }),
    });
    const dSug = await rSug.json();
    assert(rSug.status === 201, "Suggestion POST failed");
    await fetch(`${BASE_URL}/api/admin/suggestions/${dSug.data._id}`, {
      method: "DELETE",
      headers: { Cookie: cookie1 },
    });

    // 7. Password change works and invalidates previous session token
    console.log("7. Verifying password change & old session invalidation...");
    const rPwChange = await fetch(`${BASE_URL}/api/admin/profile/password`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie1 },
      body: JSON.stringify({ currentPassword: pass1, newPassword: pass2 }),
    });
    assert(rPwChange.status === 200, "Password change failed");
    const cookie2 = (rPwChange.headers.get("set-cookie") || "").split(";")[0];

    // Old cookie1 MUST now be rejected!
    const rOldCookieCheck = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Cookie: cookie1 },
    });
    assert(rOldCookieCheck.status === 401, `Expected old cookie to be invalidated (401), got ${rOldCookieCheck.status}`);

    // New cookie2 works
    const rNewCookieCheck = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Cookie: cookie2 },
    });
    assert(rNewCookieCheck.status === 200, "Expected rotated cookie2 to work");

    // 6. Logout clears session
    console.log("6. Verifying logout...");
    const rLogout = await fetch(`${BASE_URL}/api/auth/logout`, {
      method: "POST",
      headers: { Cookie: cookie2 },
    });
    assert(rLogout.status === 200, "Logout failed");

    console.log("\n🎉 === ALL PHASE 2 VERIFICATION CHECKS PASSED! ===");
  } finally {
    await AdminUser.deleteOne({ email: testEmail });
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error("❌ Phase 2 Verification Failed:", err);
  process.exit(1);
});
