"use client";

import React, { useState } from "react";
import { Palette, Edit2, Plus, Check, X, Upload, CloudRain, Flame } from "lucide-react";

interface ScenesManagerProps {
  scenes: any[];
  moods: any[];
  onRefresh: () => Promise<void>;
}

export function ScenesManager({ scenes, moods, onRefresh }: ScenesManagerProps) {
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
    backgroundImage: "/scenes/main-tapri.jpg",
    defaultMood: "all",
    bulbColor: "#FFB03A",
    rainEnabled: false,
    rainIntensity: "off",
    steamEnabled: true,
    steamDensity: 1.2,
    order: 1,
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
      backgroundImage: "/scenes/main-tapri.jpg",
      defaultMood: "all",
      bulbColor: "#FFB03A",
      rainEnabled: false,
      rainIntensity: "off",
      steamEnabled: true,
      steamDensity: 1.2,
      order: scenes.length + 1,
      active: true,
    });
    setError(null);
  };

  const openEdit = (sc: any) => {
    setEditing(sc);
    setIsAdding(false);
    setForm({
      name: sc.name || "",
      slug: sc.slug || "",
      displayNameHindi: sc.displayNameHindi || "",
      description: sc.description || "",
      backgroundImage: sc.backgroundImage || "/scenes/main-tapri.jpg",
      defaultMood: sc.defaultMood || "all",
      bulbColor: sc.lighting?.bulbColor || "#FFB03A",
      rainEnabled: Boolean(sc.rain?.enabled),
      rainIntensity: sc.rain?.defaultIntensity || "off",
      steamEnabled: sc.steam?.enabled ?? true,
      steamDensity: sc.steam?.density ?? 1.2,
      order: sc.order ?? 0,
      active: sc.active ?? true,
    });
    setError(null);
  };

  const handleUploadBg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", "scene");
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Upload failed");
      setForm((prev) => ({ ...prev, backgroundImage: data.asset.url }));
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
      const payload = {
        name: form.name,
        slug: form.slug,
        displayNameHindi: form.displayNameHindi,
        description: form.description,
        backgroundImage: form.backgroundImage,
        defaultMood: form.defaultMood,
        lighting: {
          ambient: "rgba(18, 10, 6, 0.45)",
          bulbColor: form.bulbColor,
          glowRadius: 55,
          dimOpacity: 0.35,
        },
        rain: {
          enabled: form.rainEnabled,
          defaultIntensity: form.rainIntensity,
        },
        steam: {
          enabled: form.steamEnabled,
          density: Number(form.steamDensity) || 1.2,
        },
        order: Number(form.order) || 0,
        active: form.active,
      };

      const url = editing ? `/api/admin/scenes/${editing._id}` : "/api/admin/scenes";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to save scene");
      setEditing(null);
      setIsAdding(false);
      await onRefresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (sc: any) => {
    await fetch(`/api/admin/scenes/${sc._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !sc.active }),
    });
    await onRefresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-amber-200 flex items-center gap-2">
            <Palette className="w-4 h-4 text-amber-400" />
            <span>Scene Engine Management ({scenes.length})</span>
          </h2>
          <p className="text-xs text-chai-400">
            Configure backgrounds, lighting, rain defaults, steam, and mood mappings.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-lg text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Add Scene</span>
        </button>
      </div>

      {(isAdding || editing) && (
        <form
          onSubmit={handleSave}
          className="bg-chai-900/90 border border-amber-500/30 rounded-xl p-5 space-y-4 text-xs"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-amber-200">
              {editing ? `Edit Scene: ${editing.name}` : "Create Scene"}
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
              <label className="block text-chai-300 mb-1">Scene Name *</label>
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
              <label className="block text-chai-300 mb-1">Default Mood</label>
              <select
                value={form.defaultMood}
                onChange={(e) => setForm({ ...form, defaultMood: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-2 text-chai-200"
              >
                {moods.map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.name}
                  </option>
                ))}
              </select>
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
              src={form.backgroundImage}
              alt="Scene preview"
              className="w-24 h-14 rounded-lg object-cover border border-chai-800"
            />
            <div className="flex-1 min-w-[200px]">
              <label className="block text-chai-300 mb-1">Background Image URL</label>
              <input
                type="text"
                value={form.backgroundImage}
                onChange={(e) => setForm({ ...form, backgroundImage: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-white"
              />
            </div>
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded bg-chai-950 border border-chai-700 text-amber-300">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? "Uploading..." : "Upload BG"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleUploadBg}
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-center">
            <div>
              <label className="block text-chai-300 mb-1">Rain Default</label>
              <select
                value={form.rainIntensity}
                onChange={(e) =>
                  setForm({
                    ...form,
                    rainIntensity: e.target.value,
                    rainEnabled: e.target.value !== "off",
                  })
                }
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-chai-200"
              >
                <option value="off">Off</option>
                <option value="light">Light</option>
                <option value="medium">Medium</option>
                <option value="heavy">Heavy</option>
              </select>
            </div>
            <div>
              <label className="block text-chai-300 mb-1">Bulb Color</label>
              <input
                type="color"
                value={form.bulbColor}
                onChange={(e) => setForm({ ...form, bulbColor: e.target.value })}
                className="w-full h-8 bg-chai-950 border border-chai-800 rounded cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-chai-300 mb-1">Order</label>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-white"
              />
            </div>
            <div className="pt-4 flex gap-3">
              <label className="inline-flex items-center gap-1.5 text-chai-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.steamEnabled}
                  onChange={(e) => setForm({ ...form, steamEnabled: e.target.checked })}
                />
                <span>Steam</span>
              </label>
              <label className="inline-flex items-center gap-1.5 text-chai-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                <span>Active</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-white px-5 py-2 rounded-lg font-semibold"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : "Save Scene"}</span>
            </button>
          </div>
        </form>
      )}

      {/* Scenes Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {scenes.map((sc) => (
          <div
            key={sc._id}
            className="bg-chai-900/70 border border-chai-800 rounded-xl overflow-hidden flex flex-col"
          >
            <div className="relative h-32 bg-chai-950">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sc.backgroundImage}
                alt={sc.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => handleToggleActive(sc)}
                className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-semibold backdrop-blur-md ${
                  sc.active
                    ? "bg-emerald-950/80 text-emerald-300 border border-emerald-500/40"
                    : "bg-zinc-900/80 text-zinc-400"
                }`}
              >
                {sc.active ? "Active" : "Disabled"}
              </button>
            </div>
            <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
              <div>
                <h4 className="font-bold text-white text-xs">{sc.name}</h4>
                <p className="text-[11px] text-amber-300 font-devanagari">{sc.displayNameHindi}</p>
                <p className="text-[10px] text-chai-400 mt-1 line-clamp-2">{sc.description}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-chai-800/60 text-[10px] text-chai-300">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1">
                    <CloudRain className="w-3 h-3 text-sky-400" />
                    {sc.rain?.defaultIntensity || "off"}
                  </span>
                  {sc.steam?.enabled && (
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <Flame className="w-3 h-3" /> Steam
                    </span>
                  )}
                </div>
                <button
                  onClick={() => openEdit(sc)}
                  className="p-1 text-amber-300 hover:text-white rounded"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
