"use client";

import React, { useState, useEffect } from "react";
import { X, Check, Loader2 } from "lucide-react";

interface SongEditorModalProps {
  song: any;
  isOpen: boolean;
  onClose: () => void;
  onSongUpdated: (updatedSong: any) => void;
  moods: any[];
  scenes: any[];
}

export function SongEditorModal({
  song,
  isOpen,
  onClose,
  onSongUpdated,
  moods,
  scenes,
}: SongEditorModalProps) {
  const [formData, setFormData] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (song) {
      setFormData({
        title: song.title || "",
        artist: song.artist || "",
        album: song.album || "",
        language: song.language || "Hindi",
        era: song.era || "90s",
        energy: song.energy || "low",
        moods: song.moods || ["all"],
        sceneId: song.sceneId || "scene-main-tapri",
        status: song.status || "active",
        featured: song.featured || false,
        tags: Array.isArray(song.tags) ? song.tags.join(", ") : song.tags || "",
      });
    }
  }, [song]);

  if (!isOpen || !formData) return null;

  const toggleMood = (slug: string) => {
    setFormData((prev: any) => {
      const exists = prev.moods.includes(slug);
      let updated = exists
        ? prev.moods.filter((m: string) => m !== slug)
        : [...prev.moods, slug];
      if (!updated.includes("all")) updated.unshift("all");
      return { ...prev, moods: updated };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);

      const payload = {
        ...formData,
        tags: typeof formData.tags === "string"
          ? formData.tags.split(",").map((t: string) => t.trim()).filter(Boolean)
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
      <div className="bg-chai-900 border border-chai-800 rounded-2xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-chai-800 flex items-center justify-between bg-chai-950">
          <h2 className="font-bold text-amber-200 text-sm">Edit Song Details</h2>
          <button onClick={onClose} className="p-1.5 text-chai-400 hover:text-white rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto flex-1 space-y-4 text-xs">
          {error && <p className="text-rose-400">{error}</p>}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-chai-300 font-medium mb-1">Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="block text-chai-300 font-medium mb-1">Artist</label>
              <input
                type="text"
                required
                value={formData.artist}
                onChange={(e) => setFormData({ ...formData, artist: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-white"
              />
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-chai-300 font-medium mb-1">Scene</label>
              <select
                value={formData.sceneId}
                onChange={(e) => setFormData({ ...formData, sceneId: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-chai-200"
              >
                {scenes.map((sc) => (
                  <option key={sc.slug || sc._id} value={sc.slug || sc._id}>
                    {sc.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-chai-300 font-medium mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-chai-200"
              >
                <option value="active">Active (Visible)</option>
                <option value="draft">Draft (Hidden)</option>
              </select>
            </div>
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
