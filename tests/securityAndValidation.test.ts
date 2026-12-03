import { describe, it, expect } from "vitest";
import {
  validatePasswordStrength,
  isValidEmail,
  isValidUsername,
  isValidHexColor,
  isSafeAssetOrHttpUrl,
  sanitizeSlug,
  validateSongInput,
} from "../lib/validation/schemas";
import { checkRateLimit, clearRateLimit } from "../lib/security/rateLimit";

describe("Security Validation & Password Policy", () => {
  it("should enforce strong admin password rules", () => {
    expect(validatePasswordStrength("weak").valid).toBe(false);
    expect(validatePasswordStrength("alllowercase123").valid).toBe(false);
    expect(validatePasswordStrength("ALLUPPERCASE123").valid).toBe(false);
    expect(validatePasswordStrength("NoNumbersHere").valid).toBe(false);
    expect(validatePasswordStrength("TapriSecure2026!").valid).toBe(true);
  });

  it("should validate usernames, emails, and hex colors", () => {
    expect(isValidEmail("admin@chaikitapri.in")).toBe(true);
    expect(isValidEmail("not-an-email")).toBe(false);

    expect(isValidUsername("tapri_admin01")).toBe(true);
    expect(isValidUsername("ab")).toBe(false);
    expect(isValidUsername("invalid user!")).toBe(false);

    expect(isValidHexColor("#F59E0B")).toBe(true);
    expect(isValidHexColor("#FFF")).toBe(true);
    expect(isValidHexColor("red")).toBe(false);
  });

  it("should reject unsafe javascript: or protocol-relative URLs", () => {
    expect(isSafeAssetOrHttpUrl("/branding/tapri-logo.png")).toBe(true);
    expect(isSafeAssetOrHttpUrl("https://www.youtube.com/watch?v=123")).toBe(true);
    expect(isSafeAssetOrHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeAssetOrHttpUrl("//evil.com/payload.js")).toBe(false);
  });

  it("should sanitize slugs and validate song payloads", () => {
    expect(sanitizeSlug("90s Retro & Chill!")).toBe("90s-retro-chill");
    expect(
      validateSongInput({
        title: "Pal Pal Dil Ke Paas",
        artist: "Kishore Kumar",
        sourceUrl: "https://www.youtube.com/watch?v=0k571vYwEHQ",
        sourceId: "0k571vYwEHQ",
      }).valid
    ).toBe(true);
    expect(
      validateSongInput({
        title: "",
        artist: "Kishore Kumar",
        sourceUrl: "https://www.youtube.com/watch?v=0k571vYwEHQ",
        sourceId: "0k571vYwEHQ",
      }).valid
    ).toBe(false);
  });

  it("should rate limit repeated login attempts per IP", () => {
    const ip = "192.0.2.99";
    clearRateLimit("test_login", ip);

    for (let i = 0; i < 3; i++) {
      const r = checkRateLimit("test_login", ip, 3, 60_000);
      expect(r.allowed).toBe(true);
    }
    const blocked = checkRateLimit("test_login", ip, 3, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });
});
