"use client";

import React, { useState, useEffect } from "react";
import { X, Check, Loader2, Upload } from "lucide-react";

interface SongEditorModalProps {
  song: any;
  isOpen: boolean;
  onClose: () => void;
  onSongUpdated: (updatedSong: any) => void;
  moods: any[];
  scenes: any[];
  playlists?: any[];
}

export function SongEditorModal({
  song,
  isOpen,
  onClose,
  onSongUpdated,
  moods,
  scenes,
  playlists = [],
}: SongEditorModalProps) {
  const [formData, setFormData] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (song) {
      setFormData({
        title: song.title || "",
        artist: song.artist || "",
        album: song.album || "",
        language: song.language || "Hindi",
        year: song.year || "",
        era: song.era || "90s",
        duration: song.duration || 0,
        sourceUrl: song.sourceUrl || "",
        artworkUrl: song.artworkUrl || song.thumbnailUrl || "",
        thumbnailUrl: song.thumbnailUrl || "",
        energy: song.energy || "low",
        moods: song.moods || ["all"],
        sceneId: song.sceneId || "main-tapri",
        playlistIds: song.playlistIds || [],
        status: song.status || "active",
        featured: Boolean(song.featured),
        tags: Array.isArray(song.tags) ? song.tags.join(", ") : song.tags || "",
      });
    }
  }, [song]);

  if (!isOpen || !formData) return null;

  const toggleMood = (slug: string) => {
    setFormData((prev: any) => {
      const exists = prev.moods.includes(slug);
      const updated = exists
        ? prev.moods.filter((m: string) => m !== slug)
        : [...prev.moods, slug];
      if (!updated.includes("all")) updated.unshift("all");
      return { ...prev, moods: updated };
    });
  };

  const togglePlaylist = (id: string) => {
    setFormData((prev: any) => {
      const exists = prev.playlistIds.includes(id);
      return {
        ...prev,
        playlistIds: exists
          ? prev.playlistIds.filter((p: string) => p !== id)
          : [...prev.playlistIds, id],
      };
    });
  };

  const handleUploadArt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", "artwork");
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Upload failed");
      setFormData((prev: any) => ({
        ...prev,
        artworkUrl: data.asset.url,
        thumbnailUrl: data.asset.url,
      }));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);

      const payload = {
        ...formData,
        year: formData.year ? Number(formData.year) : undefined,
        duration: Number(formData.duration) || 0,
        tags:
          typeof formData.tags === "string"
            ? formData.tags
                .split(",")
                .map((t: string) => t.trim())
                .filter(Boolean)
            : formData.tags,
      };

      const res = await fetch(`/api/songs/${song._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update song");
      }

      onSongUpdated(data.song);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-chai-900 border border-chai-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-chai-800 flex items-center justify-between bg-chai-950">
          <h2 className="font-bold text-amber-200 text-sm">Edit Song Details</h2>
          <button onClick={onClose} className="p-1.5 text-chai-400 hover:text-white rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto flex-1 space-y-4 text-xs">
          {error && <p className="text-rose-400">{error}</p>}

          <div className="flex gap-4 items-start">
            <div className="space-y-1.5 shrink-0">
              <div className="w-20 h-20 rounded-lg bg-chai-950 border border-chai-800 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={formData.artworkUrl || formData.thumbnailUrl || "/scenes/main-tapri.jpg"}
                  alt={formData.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <label className="cursor-pointer inline-flex items-center gap-1 text-[10px] text-amber-300">
                <Upload className="w-3 h-3" />
                <span>{uploading ? "Uploading..." : "Change Art"}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handleUploadArt}
                />
              </label>
            </div>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-chai-300 font-medium mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-white"
                />
              </div>
              <div>
                <label className="block text-chai-300 font-medium mb-1">Artist *</label>
                <input
                  type="text"
                  required
                  value={formData.artist}
                  onChange={(e) => setFormData({ ...formData, artist: e.target.value })}
                  className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-white"
                />
              </div>
              <div>
                <label className="block text-chai-300 font-medium mb-1">Album</label>
                <input
                  type="text"
                  value={formData.album}
                  onChange={(e) => setFormData({ ...formData, album: e.target.value })}
                  className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-white"
                />
              </div>
              <div>
                <label className="block text-chai-300 font-medium mb-1">Language</label>
                <input
                  type="text"
                  value={formData.language}
                  onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                  className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-white"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-chai-300 font-medium mb-1">Year</label>
              <input
                type="number"
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="block text-chai-300 font-medium mb-1">Era</label>
              <input
                type="text"
                value={formData.era}
                onChange={(e) => setFormData({ ...formData, era: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="block text-chai-300 font-medium mb-1">Duration (sec)</label>
              <input
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-white"
              />
            </div>
            <div className="flex items-end pb-1.5">
              <label className="inline-flex items-center gap-2 text-amber-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                />
                <span>Featured Song</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-chai-300 font-medium mb-1">Moods</label>
            <div className="flex flex-wrap gap-1.5">
              {moods.map((m) => {
                const selected = formData.moods.includes(m.slug);
                return (
                  <button
                    type="button"
                    key={m.slug}
                    onClick={() => toggleMood(m.slug)}
                    className={`px-2.5 py-1 rounded-full border text-[11px] transition ${
                      selected
                        ? "bg-amber-600 text-white border-amber-500 font-semibold"
                        : "bg-chai-950 text-chai-300 border-chai-800"
                    }`}
                  >
                    {m.name}
                  </button>
                );
              })}
            </div>
          </div>

          {playlists.length > 0 && (
            <div>
              <label className="block text-chai-300 font-medium mb-1">Playlists</label>
              <div className="flex flex-wrap gap-1.5">
                {playlists.map((pl) => {
                  const selected = formData.playlistIds.includes(pl._id);
                  return (
                    <button
                      type="button"
                      key={pl._id}
                      onClick={() => togglePlaylist(pl._id)}
                      className={`px-2.5 py-1 rounded-full border text-[11px] transition ${
                        selected
                          ? "bg-emerald-700 text-white border-emerald-500 font-semibold"
                          : "bg-chai-950 text-chai-300 border-chai-800"
                      }`}
                    >
                      {pl.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-chai-300 font-medium mb-1">Scene</label>
              <select
                value={formData.sceneId}
                onChange={(e) => setFormData({ ...formData, sceneId: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-chai-200"
              >
                {scenes.map((sc) => (
                  <option key={sc.slug || sc._id} value={sc.slug}>
                    {sc.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-chai-300 font-medium mb-1">Publication Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-chai-200"
              >
                <option value="active">Active (Published)</option>
                <option value="draft">Draft (Unpublished)</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-chai-300 font-medium mb-1">Source URL</label>
            <input
              type="url"
              value={formData.sourceUrl}
              onChange={(e) => setFormData({ ...formData, sourceUrl: e.target.value })}
              className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-white"
            />
          </div>

          <div>
            <label className="block text-chai-300 font-medium mb-1">Tags (comma separated)</label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-chai-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-chai-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white px-5 py-2 rounded-lg font-semibold transition"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
