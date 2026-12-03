"use client";

import React, { useState } from "react";
import { Plus, Edit2, Trash2, Check, X, Upload, ListMusic, Star, Globe, Lock } from "lucide-react";

interface PlaylistsManagerProps {
  playlists: any[];
  songs: any[];
  onRefresh: () => Promise<void>;
}

export function PlaylistsManager({ playlists, songs, onRefresh }: PlaylistsManagerProps) {
  const [editing, setEditing] = useState<any | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    displayNameHindi: "",
    description: "",
    coverImage: "/scenes/main-tapri.jpg",
    songIds: [] as string[],
    order: 1,
    isPublic: true,
    featured: false,
    active: true,
  });

  const openAdd = () => {
    setIsAdding(true);
    setEditing(null);
    setForm({
      name: "",
      slug: "",
      displayNameHindi: "",
      description: "",
      coverImage: "/scenes/main-tapri.jpg",
      songIds: [],
      order: playlists.length + 1,
      isPublic: true,
      featured: false,
      active: true,
    });
    setError(null);
  };

  const openEdit = (pl: any) => {
    setEditing(pl);
    setIsAdding(false);
    setForm({
      name: pl.name || "",
      slug: pl.slug || "",
      displayNameHindi: pl.displayNameHindi || "",
      description: pl.description || "",
      coverImage: pl.coverImage || "/scenes/main-tapri.jpg",
      songIds: pl.songIds || [],
      order: pl.order ?? 0,
      isPublic: pl.isPublic ?? true,
      featured: Boolean(pl.featured),
      active: pl.active ?? true,
    });
    setError(null);
  };

  const toggleSong = (songId: string) => {
    setForm((prev) => ({
      ...prev,
      songIds: prev.songIds.includes(songId)
        ? prev.songIds.filter((id) => id !== songId)
        : [...prev.songIds, songId],
    }));
  };

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", "playlist");
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Upload failed");
      setForm((prev) => ({ ...prev, coverImage: data.asset.url }));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      const url = editing ? `/api/admin/playlists/${editing._id}` : "/api/admin/playlists";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to save playlist");
      setEditing(null);
      setIsAdding(false);
      await onRefresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (pl: any) => {
    if (!confirm(`Delete playlist "${pl.name}"?`)) return;
    await fetch(`/api/admin/playlists/${pl._id}`, { method: "DELETE" });
    await onRefresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-amber-200 flex items-center gap-2">
            <ListMusic className="w-4 h-4 text-amber-400" />
            <span>Playlists ({playlists.length})</span>
          </h2>
          <p className="text-xs text-chai-400">
            Curate public or private playlists with artwork and song ordering.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-lg text-xs font-semibold transition"
        >
          <Plus className="w-4 h-4" />
          <span>Create Playlist</span>
        </button>
      </div>

      {(isAdding || editing) && (
        <form
          onSubmit={handleSave}
          className="bg-chai-900/90 border border-amber-500/30 rounded-xl p-5 space-y-4 text-xs"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-amber-200">
              {editing ? `Edit Playlist: ${editing.name}` : "Create Playlist"}
            </h3>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setIsAdding(false);
              }}
              className="text-chai-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {error && <p className="text-rose-400">{error}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-chai-300 mb-1">Playlist Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-chai-300 mb-1">Hindi Title</label>
              <input
                type="text"
                value={form.displayNameHindi}
                onChange={(e) => setForm({ ...form, displayNameHindi: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-2 text-white font-devanagari"
              />
            </div>
            <div>
              <label className="block text-chai-300 mb-1">Display Order</label>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-2 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-chai-300 mb-1">Description</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-2 text-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={form.coverImage || "/scenes/main-tapri.jpg"}
              alt="Cover"
              className="w-16 h-12 rounded-lg object-cover border border-chai-800"
            />
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-chai-950 border border-chai-700 text-amber-300">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? "Uploading..." : "Upload Cover Artwork"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleUploadCover}
              />
            </label>
            <label className="inline-flex items-center gap-1.5 text-chai-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublic}
                onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
              />
              <span>Public Playlist</span>
            </label>
            <label className="inline-flex items-center gap-1.5 text-amber-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              <span>Featured</span>
            </label>
          </div>

          <div>
            <label className="block text-chai-300 mb-2">
              Songs in Playlist ({form.songIds.length} selected)
            </label>
            <div className="max-h-44 overflow-y-auto bg-chai-950 border border-chai-800 rounded-lg p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {songs.map((s) => {
                const checked = form.songIds.includes(s._id);
                return (
                  <label
                    key={s._id}
                    className={`flex items-center gap-2 p-1.5 rounded cursor-pointer transition ${
                      checked ? "bg-amber-600/20 text-amber-200" : "hover:bg-chai-900 text-chai-300"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSong(s._id)}
                    />
                    <span className="truncate">{s.title} — {s.artist}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-white px-5 py-2 rounded-lg font-semibold"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : "Save Playlist"}</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {playlists.map((pl) => (
          <div
            key={pl._id}
            className="bg-chai-900/60 border border-chai-800 rounded-xl p-4 flex gap-4 items-start"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={pl.coverImage || "/scenes/main-tapri.jpg"}
              alt={pl.name}
              className="w-20 h-20 rounded-xl object-cover border border-chai-800 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-bold text-white text-sm truncate flex items-center gap-1.5">
                  <span>{pl.name}</span>
                  {pl.featured && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />}
                </h4>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-chai-950 border border-chai-800 text-chai-300 inline-flex items-center gap-1">
                  {pl.isPublic ? <Globe className="w-3 h-3 text-emerald-400" /> : <Lock className="w-3 h-3 text-amber-400" />}
                  {pl.isPublic ? "Public" : "Private"}
                </span>
              </div>
              {pl.displayNameHindi && (
                <p className="text-xs text-amber-300 font-devanagari">{pl.displayNameHindi}</p>
              )}
              <p className="text-[11px] text-chai-300 mt-1 line-clamp-2">{pl.description}</p>
              <div className="flex items-center justify-between mt-3 pt-2 border-t border-chai-800/60">
                <span className="text-[11px] text-chai-400">
                  {pl.songIds?.length || 0} songs • Order #{pl.order}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEdit(pl)}
                    className="p-1.5 text-chai-300 hover:text-amber-300 rounded"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(pl)}
                    className="p-1.5 text-chai-400 hover:text-rose-400 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
