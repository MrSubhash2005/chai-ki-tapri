"use client";

import React, { useState } from "react";
import { Plus, Edit2, Trash2, Check, X, Upload, Sparkles } from "lucide-react";

interface MoodsManagerProps {
  moods: any[];
  onRefresh: () => Promise<void>;
}

export function MoodsManager({ moods, onRefresh }: MoodsManagerProps) {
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
    icon: "Music",
    order: 10,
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
      icon: "Music",
      order: moods.length + 1,
      active: true,
    });
    setError(null);
  };

  const openEdit = (m: any) => {
    setEditing(m);
    setIsAdding(false);
    setForm({
      name: m.name || "",
      slug: m.slug || "",
      displayNameHindi: m.displayNameHindi || "",
      description: m.description || "",
      icon: m.icon || "Music",
      order: m.order ?? 0,
      active: m.active ?? true,
    });
    setError(null);
  };

  const handleUploadIcon = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", "mood");
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Upload failed");
      setForm((prev) => ({ ...prev, icon: data.asset.url }));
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
      const url = editing ? `/api/admin/moods/${editing._id}` : "/api/admin/moods";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to save mood");
      setEditing(null);
      setIsAdding(false);
      await onRefresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (m: any) => {
    await fetch(`/api/admin/moods/${m._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !m.active }),
    });
    await onRefresh();
  };

  const handleDelete = async (m: any) => {
    if (m.slug === "all") {
      alert("The default ALL mood cannot be deleted.");
      return;
    }
    if (!confirm(`Delete mood "${m.name}"?`)) return;
    await fetch(`/api/admin/moods/${m._id}`, { method: "DELETE" });
    await onRefresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-amber-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Mood Management ({moods.length})</span>
          </h2>
          <p className="text-xs text-chai-400">
            Active moods appear dynamically on the homepage selector.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-lg text-xs font-semibold transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Mood</span>
        </button>
      </div>

      {(isAdding || editing) && (
        <form
          onSubmit={handleSave}
          className="bg-chai-900/90 border border-amber-500/30 rounded-xl p-5 space-y-4 text-xs"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-amber-200">
              {editing ? `Edit Mood: ${editing.name}` : "Create New Mood"}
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
              <label className="block text-chai-300 mb-1">Mood Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. PUNJABI"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-chai-300 mb-1">Slug</label>
              <input
                type="text"
                placeholder="e.g. punjabi"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-chai-300 mb-1">Hindi Display Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. पंजाबी तड़का"
                value={form.displayNameHindi}
                onChange={(e) => setForm({ ...form, displayNameHindi: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-2 text-white font-devanagari"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-chai-300 mb-1">Description</label>
              <input
                type="text"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-2 text-white"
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <input
                type="text"
                placeholder="Icon name or image URL"
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                className="bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-white w-52"
              />
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-chai-950 border border-chai-700 text-amber-300 hover:border-amber-500">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? "Uploading..." : "Upload Icon"}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  className="hidden"
                  onChange={handleUploadIcon}
                />
              </label>
              <label className="inline-flex items-center gap-2 text-chai-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                <span>Active</span>
              </label>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-lg font-semibold"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : "Save Mood"}</span>
            </button>
          </div>
        </form>
      )}

      {/* Moods Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {moods.map((m) => (
          <div
            key={m._id}
            className="bg-chai-900/60 border border-chai-800 rounded-xl p-4 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {m.icon?.startsWith("/") || m.icon?.startsWith("http") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={m.icon}
                    alt={m.name}
                    className="w-9 h-9 rounded-lg object-cover border border-chai-800"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-300 text-xs font-bold">
                    #{m.order}
                  </div>
                )}
                <div>
                  <h4 className="font-bold text-white text-xs">{m.name}</h4>
                  <p className="text-[11px] text-amber-300 font-devanagari">
                    {m.displayNameHindi}
                  </p>
                  <p className="text-[10px] text-chai-400">slug: {m.slug}</p>
                </div>
              </div>

              <button
                onClick={() => handleToggleActive(m)}
                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                  m.active
                    ? "bg-emerald-950/70 text-emerald-400 border border-emerald-800/50"
                    : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {m.active ? "Active" : "Hidden"}
              </button>
            </div>

            {m.description && (
              <p className="text-[11px] text-chai-300 line-clamp-2">{m.description}</p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-chai-800/60">
              <button
                onClick={() => openEdit(m)}
                className="p-1.5 text-chai-300 hover:text-amber-300 rounded-lg"
                title="Edit Mood"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDelete(m)}
                className="p-1.5 text-chai-400 hover:text-rose-400 rounded-lg"
                title="Delete Mood"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
