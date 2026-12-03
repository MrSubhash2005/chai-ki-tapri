export function sanitizeString(val: unknown, maxLen = 500): string {
  if (typeof val !== "string") return "";
  return val.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, maxLen);
}

export function sanitizeSlug(val: unknown): string {
  if (typeof val !== "string") return "";
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-\s]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidUsername(username: string): boolean {
  return /^[a-zA-Z0-9_.-]{3,32}$/.test(username);
}

export function isValidHexColor(color: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(color);
}

export function isSafeAssetOrHttpUrl(url: string): boolean {
  if (!url) return true; // optional field
  if (url.startsWith("/")) return !url.startsWith("//");
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export interface PasswordValidationResult {
  valid: boolean;
  error?: string;
}

export function validatePasswordStrength(password: string): PasswordValidationResult {
  if (typeof password !== "string" || password.length < 8) {
    return {
      valid: false,
      error: "Password must be at least 8 characters long.",
    };
  }
  if (password.length > 128) {
    return {
      valid: false,
      error: "Password cannot exceed 128 characters.",
    };
  }
  if (!/[A-Z]/.test(password)) {
    return {
      valid: false,
      error: "Password must contain at least one uppercase letter.",
    };
  }
  if (!/[a-z]/.test(password)) {
    return {
      valid: false,
      error: "Password must contain at least one lowercase letter.",
    };
  }
  if (!/[0-9]/.test(password)) {
    return {
      valid: false,
      error: "Password must contain at least one number.",
    };
  }
  return { valid: true };
}

export function validateSongInput(body: any): { valid: boolean; error?: string } {
  const title = sanitizeString(body?.title, 200);
  const artist = sanitizeString(body?.artist, 200);
  const sourceUrl = sanitizeString(body?.sourceUrl, 500);
  const sourceId = sanitizeString(body?.sourceId, 120);

  if (!title) return { valid: false, error: "Song title is required." };
  if (!artist) return { valid: false, error: "Artist name is required." };
  if (!sourceUrl || !isSafeAssetOrHttpUrl(sourceUrl)) {
    return { valid: false, error: "A valid http/https source URL is required." };
  }
  if (!sourceId) return { valid: false, error: "Source ID is required." };

  if (body?.year !== undefined && body?.year !== null && body?.year !== "") {
    const yr = Number(body.year);
    if (Number.isNaN(yr) || yr < 1900 || yr > new Date().getFullYear() + 1) {
      return { valid: false, error: "Year must be between 1900 and next year." };
    }
  }

  return { valid: true };
}
