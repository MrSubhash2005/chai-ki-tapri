import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

export const ALLOWED_IMAGE_MIME_TYPES = new Map<string, string>([
  ["image/png", ".png"],
  ["image/jpeg", ".jpg"],
  ["image/jpg", ".jpg"],
  ["image/webp", ".webp"],
  ["image/svg+xml", ".svg"],
  ["image/x-icon", ".ico"],
  ["image/vnd.microsoft.icon", ".ico"],
]);

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB

export type UploadCategory =
  | "logo"
  | "artwork"
  | "scene"
  | "mood"
  | "playlist"
  | "general";

const VALID_CATEGORIES = new Set<UploadCategory>([
  "logo",
  "artwork",
  "scene",
  "mood",
  "playlist",
  "general",
]);

export interface StoredFileResult {
  filename: string;
  originalName: string;
  url: string;
  mimeType: string;
  size: number;
  category: UploadCategory;
  storageProvider: "local" | "external";
}

export function getUploadRootDir(): string {
  return path.join(process.cwd(), "uploads");
}

export function sanitizeCategory(input?: string): UploadCategory {
  if (input && VALID_CATEGORIES.has(input as UploadCategory)) {
    return input as UploadCategory;
  }
  return "general";
}

export async function saveUploadedImage(
  file: File,
  categoryInput?: string
): Promise<StoredFileResult> {
  const mimeType = (file.type || "").toLowerCase();
  const ext = ALLOWED_IMAGE_MIME_TYPES.get(mimeType);
  if (!ext) {
    throw new Error(
      "Unsupported file type. Allowed formats: PNG, JPG, WEBP, SVG, ICO."
    );
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error(
      `Invalid file size. Maximum allowed size is ${MAX_UPLOAD_BYTES / (1024 * 1024)}MB.`
    );
  }

  const category = sanitizeCategory(categoryInput);
  const buffer = Buffer.from(await file.arrayBuffer());

  if (mimeType === "image/png") {
    const pngSig = buffer.subarray(0, 4).toString("hex");
    if (pngSig !== "89504e47") {
      throw new Error("Invalid PNG file header.");
    }
  } else if (mimeType === "image/jpeg" || mimeType === "image/jpg") {
    if (buffer[0] !== 0xff || buffer[1] !== 0xd8) {
      throw new Error("Invalid JPEG file header.");
    }
  }

  const uniqueId = crypto.randomBytes(8).toString("hex");
  const safeBase = (file.name || "asset")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 32);
  const filename = `${Date.now()}-${uniqueId}-${safeBase}${ext}`;

  // If running on Vercel with Vercel Blob configured, upload via Vercel Blob REST API
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (blobToken) {
    const blobPath = `chai-ki-tapri/${category}/${filename}`;
    const res = await fetch(`https://blob.vercel-storage.com/${blobPath}`, {
      method: "PUT",
      headers: {
        authorization: `Bearer ${blobToken}`,
        "x-content-type": mimeType,
        "x-api-version": "7",
      },
      body: buffer,
    });
    if (!res.ok) {
      throw new Error("Cloud blob upload failed. Verify BLOB_READ_WRITE_TOKEN.");
    }
    const blobData = await res.json();
    return {
      filename,
      originalName: file.name || filename,
      url: blobData.url,
      mimeType,
      size: file.size,
      category,
      storageProvider: "external",
    };
  }

  // Otherwise persist locally (works on local Node/Docker/VPS; Vercel serverless FS is read-only)
  try {
    const targetDir = path.join(getUploadRootDir(), category);
    await fs.mkdir(targetDir, { recursive: true });
    const targetPath = path.join(targetDir, filename);
    await fs.writeFile(targetPath, buffer);
  } catch (err: any) {
    if (err?.code === "EROFS" || process.env.VERCEL) {
      throw new Error(
        "Serverless filesystem is read-only on Vercel. Configure BLOB_READ_WRITE_TOKEN in Vercel Environment Variables for runtime image uploads, or paste an image URL."
      );
    }
    throw err;
  }

  return {
    filename,
    originalName: file.name || filename,
    url: `/api/uploads/${category}/${filename}`,
    mimeType,
    size: file.size,
    category,
    storageProvider: "local",
  };
}

export async function deleteStoredFile(relativeUrl: string): Promise<void> {
  if (!relativeUrl.startsWith("/api/uploads/")) return;
  const subPath = relativeUrl.replace("/api/uploads/", "");
  const segments = subPath.split("/").filter(Boolean);
  if (segments.length !== 2) return;
  const [cat, name] = segments;
  if (!VALID_CATEGORIES.has(cat as UploadCategory)) return;
  if (name.includes("..") || name.includes("/") || name.includes("\\")) return;

  const fullPath = path.join(getUploadRootDir(), cat, name);
  try {
    await fs.unlink(fullPath);
  } catch {
    // File may already be removed
  }
}
