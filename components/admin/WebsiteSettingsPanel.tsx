"use client";

import React, { useState, useEffect } from "react";
import { Settings, Check, Loader2, AlertTriangle } from "lucide-react";

interface WebsiteSettingsPanelProps {
  settings: any;
  moods: any[];
  scenes: any[];
  onSaved: (updated: any) => void;
}

export function WebsiteSettingsPanel({
  settings,
  moods,
  scenes,
  onSaved,
}: WebsiteSettingsPanelProps) {
  const [form, setForm] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (settings) {
      setForm({
        welcomeMessage: settings.welcomeMessage || "Chai garam hai bhai ☕",
        general: {
          maintenanceMode: Boolean(settings.general?.maintenanceMode),
          maintenanceMessage:
            settings.general?.maintenanceMessage ||
            "टपरी पर अभी चाय उबल रही है, थोड़ी देर में मिलते हैं ☕",
          featuredTitle: settings.general?.featuredTitle || "Tapri Specials",
          showFeaturedPlaylist: settings.general?.showFeaturedPlaylist ?? true,
          defaultScene: settings.general?.defaultScene || "main-tapri",
          defaultMood: settings.general?.defaultMood || "all",
        },
        audioDefaults: {
          musicVolume: settings.audioDefaults?.musicVolume ?? 80,
          ambientVolume: settings.audioDefaults?.ambientVolume ?? 40,
          autoPlayPrompt: settings.audioDefaults?.autoPlayPrompt ?? true,
        },
        socialLinks: {
          contactEmail: settings.socialLinks?.contactEmail || "contact@chaikitapri.in",
          contactPhone: settings.socialLinks?.contactPhone || "",
        },
      });
    }
  }, [settings]);

  if (!form) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMsg(null);
      setError(null);
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to save settings");
      onSaved(data.settings);
      setMsg("General website settings persisted to MongoDB.");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-amber-200 flex items-center gap-2">
            <Settings className="w-4 h-4 text-amber-400" />
            <span>General Website Settings</span>
          </h2>
          <p className="text-xs text-chai-400">
            Configure maintenance mode, defaults, volume levels, and contact details.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white px-5 py-2 rounded-lg font-semibold"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          <span>Save Settings</span>
        </button>
      </div>

      {error && <p className="text-rose-400">{error}</p>}
      {msg && <p className="text-emerald-400">{msg}</p>}

      {/* Maintenance Mode */}
      <div className="bg-chai-900/60 border border-chai-800 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-amber-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Maintenance Mode</span>
            </h3>
            <p className="text-[11px] text-chai-400">
              When active, visitors see a friendly chai-break notice while /admin remains accessible.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.general.maintenanceMode}
              onChange={(e) =>
                setForm({
                  ...form,
                  general: { ...form.general, maintenanceMode: e.target.checked },
                })
              }
            />
            <span className={form.general.maintenanceMode ? "text-amber-300 font-bold" : "text-chai-400"}>
              {form.general.maintenanceMode ? "Enabled" : "Off"}
            </span>
          </label>
        </div>
        <div>
          <label className="block text-chai-300 mb-1">Maintenance Message</label>
          <input
            type="text"
            value={form.general.maintenanceMessage}
            onChange={(e) =>
              setForm({
                ...form,
                general: { ...form.general, maintenanceMessage: e.target.value },
              })
            }
            className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white font-devanagari"
          />
        </div>
      </div>

      {/* Homepage & Defaults */}
      <div className="bg-chai-900/60 border border-chai-800 rounded-xl p-5 space-y-4">
        <h3 className="font-bold text-amber-200">Homepage & Playback Defaults</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-chai-300 mb-1">Default Scene</label>
            <select
              value={form.general.defaultScene}
              onChange={(e) =>
                setForm({
                  ...form,
                  general: { ...form.general, defaultScene: e.target.value },
                })
              }
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-chai-200"
            >
              {scenes.map((sc) => (
                <option key={sc.slug} value={sc.slug}>
                  {sc.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-chai-300 mb-1">Default Mood</label>
            <select
              value={form.general.defaultMood}
              onChange={(e) =>
                setForm({
                  ...form,
                  general: { ...form.general, defaultMood: e.target.value },
                })
              }
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-chai-200"
            >
              {moods.map((m) => (
                <option key={m.slug} value={m.slug}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-chai-300 mb-1">
              Default Music Volume ({form.audioDefaults.musicVolume}%)
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={form.audioDefaults.musicVolume}
              onChange={(e) =>
                setForm({
                  ...form,
                  audioDefaults: {
                    ...form.audioDefaults,
                    musicVolume: Number(e.target.value),
                  },
                })
              }
              className="w-full accent-amber-500"
            />
          </div>
          <div>
            <label className="block text-chai-300 mb-1">
              Default Ambient Volume ({form.audioDefaults.ambientVolume}%)
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={form.audioDefaults.ambientVolume}
              onChange={(e) =>
                setForm({
                  ...form,
                  audioDefaults: {
                    ...form.audioDefaults,
                    ambientVolume: Number(e.target.value),
                  },
                })
              }
              className="w-full accent-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-chai-300 mb-1">Featured Section Title</label>
            <input
              type="text"
              value={form.general.featuredTitle}
              onChange={(e) =>
                setForm({
                  ...form,
                  general: { ...form.general, featuredTitle: e.target.value },
                })
              }
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-chai-300 mb-1">Chai Tap Message</label>
            <input
              type="text"
              value={form.welcomeMessage}
              onChange={(e) => setForm({ ...form, welcomeMessage: e.target.value })}
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white font-devanagari"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-chai-200 cursor-pointer">
          <input
            type="checkbox"
            checked={form.general.showFeaturedPlaylist}
            onChange={(e) =>
              setForm({
                ...form,
                general: {
                  ...form.general,
                  showFeaturedPlaylist: e.target.checked,
                },
              })
            }
          />
          <span>Show Playlists Selector on Homepage</span>
        </label>
      </div>

      {/* Contact Info */}
      <div className="bg-chai-900/60 border border-chai-800 rounded-xl p-5 space-y-3">
        <h3 className="font-bold text-amber-200">Public Contact Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-chai-300 mb-1">Contact Email</label>
            <input
              type="email"
              value={form.socialLinks.contactEmail}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialLinks: {
                    ...form.socialLinks,
                    contactEmail: e.target.value,
                  },
                })
              }
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-chai-300 mb-1">Contact Phone (Optional)</label>
            <input
              type="text"
              value={form.socialLinks.contactPhone}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialLinks: {
                    ...form.socialLinks,
                    contactPhone: e.target.value,
                  },
                })
              }
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
