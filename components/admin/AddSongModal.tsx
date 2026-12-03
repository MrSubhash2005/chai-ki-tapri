"use client";

import React, { useState } from "react";
import {
  X,
  Sparkles,
  Link2,
  Check,
  AlertCircle,
  Loader2,
  Upload,
} from "lucide-react";

interface AddSongModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSongAdded: (newSong: any) => void;
  moods: any[];
  scenes: any[];
  playlists?: any[];
}

export function AddSongModal({
  isOpen,
  onClose,
  onSongAdded,
  moods,
  scenes,
  playlists = [],
}: AddSongModalProps) {
  const [url, setUrl] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingArt, setUploadingArt] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisDone, setAnalysisDone] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    artist: "",
    album: "",
    language: "Hindi",
    year: new Date().getFullYear(),
    duration: 0,
    era: "90s",
    energy: "low",
    sourceType: "youtube",
    sourceId: "",
    sourceUrl: "",
    thumbnailUrl: "",
    artworkUrl: "",
    moods: ["all"] as string[],
    sceneId: "main-tapri",
    playlistIds: [] as string[],
    tags: "",
    shayariText: "",
    featured: false,
    status: "active",
  });

  if (!isOpen) return null;

  const handleAnalyze = async () => {
    if (!url.trim()) {
      setError("Please paste a valid YouTube or Spotify link.");
      return;
    }

    try {
      setAnalyzing(true);
      setError(null);
      setAnalysisDone(false);

      const res = await fetch("/api/admin/analyze-song", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to analyze link");
      }

      setFormData({
        title: data.metadata.title,
        artist: data.metadata.artist,
        album: data.metadata.album || "",
        language: data.suggestions.language || "Hindi",
        year: new Date().getFullYear(),
        duration: data.metadata.duration || 0,
        era: data.suggestions.era || "90s",
        energy: data.suggestions.energy || "low",
        sourceType: data.metadata.sourceType,
        sourceId: data.metadata.sourceId,
        sourceUrl: data.metadata.sourceUrl,
        thumbnailUrl: data.metadata.thumbnailUrl,
        artworkUrl: data.metadata.thumbnailUrl,
        moods: data.suggestions.moods || ["all"],
        sceneId: data.suggestions.sceneId || "main-tapri",
        playlistIds: [],
        tags: data.suggestions.tags?.join(", ") || "",
        shayariText: data.suggestions.shayari || "",
        featured: false,
        status: "active",
      });

      setAiSummary(data.suggestions.summary || "AI Analysis completed.");
      setAnalysisDone(true);
    } catch (err: any) {
      setError(err.message || "Analysis error occurred");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleUploadArtwork = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingArt(true);
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", "artwork");
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Upload failed");
      setFormData((prev) => ({
        ...prev,
        artworkUrl: data.asset.url,
        thumbnailUrl: data.asset.url,
      }));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploadingArt(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.artist) {
      setError("Title and artist are required.");
      return;
    }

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
                .map((t) => t.trim())
                .filter(Boolean)
            : formData.tags,
      };

      const res = await fetch("/api/songs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save song");
      }

      onSongAdded(data.song);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save song");
    } finally {
      setSaving(false);
    }
  };

  const toggleMood = (slug: string) => {
    setFormData((prev) => {
      const exists = prev.moods.includes(slug);
      const updated = exists
        ? prev.moods.filter((m) => m !== slug)
        : [...prev.moods, slug];
      if (!updated.includes("all")) updated.unshift("all");
      return { ...prev, moods: updated };
    });
  };

  const togglePlaylist = (id: string) => {
    setFormData((prev) => {
      const exists = prev.playlistIds.includes(id);
      return {
        ...prev,
        playlistIds: exists
          ? prev.playlistIds.filter((p) => p !== id)
          : [...prev.playlistIds, id],
      };
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-chai-900 border border-chai-800 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-chai-800 flex items-center justify-between bg-chai-950">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-600/30 text-amber-400 border border-amber-500/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-amber-200 text-sm">Add Song to Chai Ki Tapri</h2>
              <p className="text-[11px] text-chai-400">
                Source detection, metadata extraction & AI mood classification
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-chai-400 hover:text-white rounded-lg hover:bg-chai-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          {/* URL Input Bar */}
          <div className="bg-chai-950/80 p-4 rounded-xl border border-chai-800 space-y-3">
            <label className="block text-xs font-semibold text-chai-200">
              Paste Music URL (YouTube or Spotify Track)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Link2 className="w-4 h-4 text-chai-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=... or https://open.spotify.com/track/..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full bg-chai-900 border border-chai-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-chai-500 focus:outline-none focus:border-amber-500"
                />
              </div>
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={analyzing || !url}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-xs font-semibold transition shrink-0"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Analyze Song</span>
                  </>
                )}
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-rose-950/50 border border-rose-800/60 text-rose-300 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {aiSummary && (
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-950/40 border border-amber-800/40 text-amber-300 text-xs">
                <Sparkles className="w-4 h-4 shrink-0 text-amber-400" />
                <span>{aiSummary}</span>
              </div>
            )}
          </div>

          {analysisDone && (
            <form id="song-form" onSubmit={handleSave} className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl bg-chai-950/50 border border-chai-800">
                <div className="space-y-2 shrink-0">
                  <div className="w-24 h-24 rounded-lg bg-chai-900 border border-chai-800 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={formData.artworkUrl || formData.thumbnailUrl || "/scenes/main-tapri.jpg"}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <label className="cursor-pointer inline-flex items-center gap-1 text-[10px] text-amber-300 hover:text-amber-200">
                    <Upload className="w-3 h-3" />
                    <span>{uploadingArt ? "Uploading..." : "Upload Art"}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={handleUploadArtwork}
                    />
                  </label>
                </div>

                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-chai-300 font-medium mb-1">Song Title *</label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full bg-chai-900 border border-chai-800 rounded px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-chai-300 font-medium mb-1">Artist *</label>
                    <input
                      type="text"
                      required
                      value={formData.artist}
                      onChange={(e) => setFormData({ ...formData, artist: e.target.value })}
                      className="w-full bg-chai-900 border border-chai-800 rounded px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-chai-300 font-medium mb-1">Album / Movie</label>
                    <input
                      type="text"
                      value={formData.album}
                      onChange={(e) => setFormData({ ...formData, album: e.target.value })}
                      className="w-full bg-chai-900 border border-chai-800 rounded px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-chai-300 font-medium mb-1">Language</label>
                    <input
                      type="text"
                      value={formData.language}
                      onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                      className="w-full bg-chai-900 border border-chai-800 rounded px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-chai-300 font-medium mb-1">Release Year</label>
                    <input
                      type="number"
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                      className="w-full bg-chai-900 border border-chai-800 rounded px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-chai-300 font-medium mb-1">Duration (sec)</label>
                    <input
                      type="number"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
                      className="w-full bg-chai-900 border border-chai-800 rounded px-2.5 py-1.5 text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Mood Selector */}
              <div>
                <label className="block text-xs font-semibold text-chai-200 mb-2">
                  Assigned Moods (AI Suggested)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {moods.map((m) => {
                    const selected = formData.moods.includes(m.slug);
                    return (
                      <button
                        type="button"
                        key={m.slug}
                        onClick={() => toggleMood(m.slug)}
                        className={`text-xs px-2.5 py-1 rounded-full border transition flex items-center gap-1.5 ${
                          selected
                            ? "bg-amber-600 text-white border-amber-500 font-semibold"
                            : "bg-chai-950 text-chai-300 border-chai-800 hover:border-chai-700"
                        }`}
                      >
                        {selected && <Check className="w-3 h-3" />}
                        <span>{m.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Playlists */}
              {playlists.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-chai-200 mb-2">
                    Add to Playlists
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {playlists.map((pl) => {
                      const selected = formData.playlistIds.includes(pl._id);
                      return (
                        <button
                          type="button"
                          key={pl._id}
                          onClick={() => togglePlaylist(pl._id)}
                          className={`text-xs px-2.5 py-1 rounded-full border transition ${
                            selected
                              ? "bg-emerald-700 text-white border-emerald-500"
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

              {/* Scene, Era, Energy */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-chai-300 font-medium mb-1">Recommended Scene</label>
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
                  <label className="block text-chai-300 font-medium mb-1">Era</label>
                  <select
                    value={formData.era}
                    onChange={(e) => setFormData({ ...formData, era: e.target.value })}
                    className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-chai-200"
                  >
                    <option value="90s">90s Retro</option>
                    <option value="2000s">2000s Millennium</option>
                    <option value="Golden 70s">Golden 70s</option>
                    <option value="Modern">Modern Acoustic</option>
                  </select>
                </div>

                <div>
                  <label className="block text-chai-300 font-medium mb-1">Status & Featured</label>
                  <div className="flex items-center gap-2">
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="flex-1 bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-chai-200"
                    >
                      <option value="active">Active</option>
                      <option value="draft">Draft</option>
                    </select>
                    <label className="inline-flex items-center gap-1.5 text-amber-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.featured}
                        onChange={(e) =>
                          setFormData({ ...formData, featured: e.target.checked })
                        }
                      />
                      <span>Featured</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="text-xs">
                <label className="block text-chai-300 font-medium mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="sukoon, rain, acoustic, kishore"
                  className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-white"
                />
              </div>
            </form>
          )}
        </div>

        <div className="p-4 border-t border-chai-800 bg-chai-950 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs text-chai-300 hover:text-white transition"
          >
            Cancel
          </button>
          {analysisDone && (
            <button
              type="submit"
              form="song-form"
              disabled={saving}
              className="flex items-center gap-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 disabled:opacity-50 text-white px-5 py-2 rounded-lg text-xs font-semibold shadow-md transition"
            >
              {saving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving to MongoDB...</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Approve & Save Song</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
