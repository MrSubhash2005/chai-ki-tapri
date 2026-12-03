"use client";

import React, { useState, useEffect } from "react";
import { Image as ImageIcon, Upload, Trash2, Copy, Check, Loader2 } from "lucide-react";

export function MediaManager() {
  const [assets, setAssets] = useState<any[]>([]);
  const [category, setCategory] = useState("all");
  const [uploadCat, setUploadCat] = useState("artwork");
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAssets = async () => {
    const res = await fetch(`/api/admin/media?category=${category}`);
    if (res.ok) {
      const data = await res.json();
      setAssets(data.assets || []);
    }
  };

  useEffect(() => {
    loadAssets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      setError(null);
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", uploadCat);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Upload failed");
      await loadAssets();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this uploaded asset?")) return;
    await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    await loadAssets();
  };

  const copyUrl = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-amber-200 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-amber-400" />
            <span>Artwork & Media Library</span>
          </h2>
          <p className="text-xs text-chai-400">
            Upload validated images (PNG, JPG, WEBP, SVG, ICO up to 5MB) stored safely outside MongoDB documents.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={uploadCat}
            onChange={(e) => setUploadCat(e.target.value)}
            className="bg-chai-950 border border-chai-800 rounded-lg px-2.5 py-2 text-xs text-chai-200"
          >
            <option value="artwork">Category: Artwork</option>
            <option value="logo">Category: Logo</option>
            <option value="scene">Category: Scene</option>
            <option value="mood">Category: Mood Icon</option>
            <option value="playlist">Category: Playlist</option>
          </select>

          <label className="cursor-pointer flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-lg text-xs font-semibold">
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            <span>{uploading ? "Uploading..." : "Upload Image"}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon"
              className="hidden"
              onChange={handleUpload}
            />
          </label>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 rounded-lg text-xs">
          {error}
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1">
        {["all", "logo", "artwork", "scene", "mood", "playlist"].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3 py-1 rounded-full text-xs capitalize border ${
              category === cat
                ? "bg-amber-600/30 text-amber-300 border-amber-500/50"
                : "bg-chai-900 text-chai-300 border-chai-800"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {assets.length === 0 ? (
        <div className="bg-chai-900/50 border border-chai-800 rounded-xl p-10 text-center text-xs text-chai-400">
          No uploaded media in this category yet. Upload an image above to use across branding, songs, scenes, or playlists.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {assets.map((asset) => (
            <div
              key={asset._id}
              className="bg-chai-900/70 border border-chai-800 rounded-xl overflow-hidden flex flex-col"
            >
              <div className="h-32 bg-chai-950 flex items-center justify-center p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.url}
                  alt={asset.originalName}
                  className="max-h-full max-w-full object-contain rounded"
                />
              </div>
              <div className="p-3 text-[11px] space-y-2 border-t border-chai-800">
                <p className="font-semibold text-white truncate">{asset.originalName}</p>
                <div className="flex items-center justify-between text-chai-400">
                  <span className="uppercase text-[10px]">{asset.category}</span>
                  <span>{Math.round(asset.size / 1024)} KB</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    onClick={() => copyUrl(asset._id, asset.url)}
                    className="flex-1 flex items-center justify-center gap-1 py-1 rounded bg-chai-950 border border-chai-800 text-amber-300 hover:border-amber-500"
                  >
                    {copiedId === asset._id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === asset._id ? "Copied" : "Copy URL"}</span>
                  </button>
                  <button
                    onClick={() => handleDelete(asset._id)}
                    className="p-1.5 rounded bg-chai-950 border border-chai-800 text-rose-400 hover:bg-rose-950/50"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
