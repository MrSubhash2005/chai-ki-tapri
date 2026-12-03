"use client";

import React, { useState, useEffect } from "react";
import { Paintbrush, Upload, Check, Loader2, AlertCircle } from "lucide-react";

interface BrandingManagerProps {
  settings: any;
  onSaved: (updated: any) => void;
}

export function BrandingManager({ settings, onSaved }: BrandingManagerProps) {
  const [form, setForm] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (settings) {
      setForm({
        siteName: settings.siteName || "CHAI KI TAPRI",
        tagline: settings.tagline || "Ek chai. Ek gaana. Aur thoda sa sukoon.",
        branding: {
          logoUrl: settings.branding?.logoUrl || "/branding/tapri-logo.png",
          mobileLogoUrl: settings.branding?.mobileLogoUrl || "/branding/tapri-logo.png",
          faviconUrl: settings.branding?.faviconUrl || "/favicon.ico",
          footerLogoUrl: settings.branding?.footerLogoUrl || "/branding/tapri-logo.png",
          footerText:
            settings.branding?.footerText ||
            "CHAI KI TAPRI • Ek chai. Ek gaana. Aur thoda sa sukoon.",
          primaryColor: settings.branding?.primaryColor || "#F59E0B",
          secondaryColor: settings.branding?.secondaryColor || "#C68B59",
          backgroundArtworkUrl:
            settings.branding?.backgroundArtworkUrl || "/scenes/main-tapri.jpg",
        },
        seo: {
          title: settings.seo?.title || "CHAI KI TAPRI ☕ | Ek chai. Ek gaana. Aur thoda sa sukoon.",
          description: settings.seo?.description || "",
          ogImageUrl: settings.seo?.ogImageUrl || "/scenes/main-tapri.jpg",
        },
        developer: {
          name: settings.developer?.name || "",
          role: settings.developer?.role || "",
          bio: settings.developer?.bio || "",
          avatarUrl: settings.developer?.avatarUrl || "/branding/tapri-icon.png",
          github: settings.developer?.github || "",
          linkedin: settings.developer?.linkedin || "",
          email: settings.developer?.email || "",
          portfolio: settings.developer?.portfolio || "",
        },
        socialLinks: {
          instagram: settings.socialLinks?.instagram || "",
          youtube: settings.socialLinks?.youtube || "",
          twitter: settings.socialLinks?.twitter || "",
          spotify: settings.socialLinks?.spotify || "",
          contactEmail: settings.socialLinks?.contactEmail || "",
          contactPhone: settings.socialLinks?.contactPhone || "",
        },
      });
    }
  }, [settings]);

  if (!form) return null;

  const uploadImage = async (
    file: File,
    fieldPath: string,
    category: string
  ) => {
    try {
      setUploadingField(fieldPath);
      setError(null);
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", category);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Upload failed");

      const url = data.asset.url;
      setForm((prev: any) => {
        if (fieldPath === "developer.avatarUrl") {
          return { ...prev, developer: { ...prev.developer, avatarUrl: url } };
        }
        if (fieldPath === "seo.ogImageUrl") {
          return { ...prev, seo: { ...prev.seo, ogImageUrl: url } };
        }
        const key = fieldPath.replace("branding.", "");
        return { ...prev, branding: { ...prev.branding, [key]: url } };
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      setMessage(null);
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Save failed");
      onSaved(data.settings);
      setMessage("Branding updated in MongoDB! Live site reflects changes immediately.");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const ImageUploadCard = ({
    label,
    value,
    fieldPath,
    category,
  }: {
    label: string;
    value: string;
    fieldPath: string;
    category: string;
  }) => (
    <div className="bg-chai-950/70 border border-chai-800 rounded-xl p-3 flex items-center gap-3">
      <div className="w-14 h-14 rounded-lg bg-chai-900 border border-chai-800 flex items-center justify-center p-1 shrink-0 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={value} alt={label} className="max-w-full max-h-full object-contain" />
      </div>
      <div className="flex-1 min-w-0 space-y-1.5">
        <p className="text-[11px] font-semibold text-chai-200">{label}</p>
        <input
          type="text"
          value={value}
          onChange={(e) => {
            const v = e.target.value;
            if (fieldPath === "seo.ogImageUrl") {
              setForm({ ...form, seo: { ...form.seo, ogImageUrl: v } });
            } else {
              const key = fieldPath.replace("branding.", "");
              setForm({ ...form, branding: { ...form.branding, [key]: v } });
            }
          }}
          className="w-full bg-chai-900 border border-chai-800 rounded px-2 py-1 text-[11px] text-white"
        />
        <label className="cursor-pointer inline-flex items-center gap-1 text-[11px] text-amber-300 hover:text-amber-200">
          <Upload className="w-3 h-3" />
          <span>
            {uploadingField === fieldPath ? "Uploading..." : "Upload New Image"}
          </span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) uploadImage(f, fieldPath, category);
            }}
          />
        </label>
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSave} className="space-y-6 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-amber-200 flex items-center gap-2">
            <Paintbrush className="w-4 h-4 text-amber-400" />
            <span>Complete Branding & Identity Management</span>
          </h2>
          <p className="text-xs text-chai-400">
            Update logos, colors, metadata, developer profile, and social links stored in MongoDB.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white px-5 py-2 rounded-lg font-semibold shadow-md"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          <span>Save Branding</span>
        </button>
      </div>

      {error && (
        <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {message && (
        <div className="p-3 bg-emerald-950/60 border border-emerald-800 text-emerald-300 rounded-lg flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* Identity & Colors */}
      <div className="bg-chai-900/60 border border-chai-800 rounded-xl p-5 space-y-4">
        <h3 className="font-bold text-amber-200">Brand Identity & Theme Colors</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-chai-300 mb-1">Website Title</label>
            <input
              type="text"
              required
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-chai-300 mb-1">Website Tagline</label>
            <input
              type="text"
              required
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-chai-300 mb-1">Primary Accent Color</label>
            <div className="flex gap-2 items-center">
              <input
                type="color"
                value={form.branding.primaryColor}
                onChange={(e) =>
                  setForm({
                    ...form,
                    branding: { ...form.branding, primaryColor: e.target.value },
                  })
                }
                className="w-10 h-9 bg-chai-950 border border-chai-800 rounded cursor-pointer"
              />
              <input
                type="text"
                value={form.branding.primaryColor}
                onChange={(e) =>
                  setForm({
                    ...form,
                    branding: { ...form.branding, primaryColor: e.target.value },
                  })
                }
                className="flex-1 bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
          </div>
          <div>
            <label className="block text-chai-300 mb-1">Secondary Wood/Chai Color</label>
            <div className="flex gap-2 items-center">
              <input
                type="color"
                value={form.branding.secondaryColor}
                onChange={(e) =>
                  setForm({
                    ...form,
                    branding: { ...form.branding, secondaryColor: e.target.value },
                  })
                }
                className="w-10 h-9 bg-chai-950 border border-chai-800 rounded cursor-pointer"
              />
              <input
                type="text"
                value={form.branding.secondaryColor}
                onChange={(e) =>
                  setForm({
                    ...form,
                    branding: { ...form.branding, secondaryColor: e.target.value },
                  })
                }
                className="flex-1 bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-chai-300 mb-1">Footer Text</label>
          <input
            type="text"
            value={form.branding.footerText}
            onChange={(e) =>
              setForm({
                ...form,
                branding: { ...form.branding, footerText: e.target.value },
              })
            }
            className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
          />
        </div>
      </div>

      {/* Logos & Artwork */}
      <div className="bg-chai-900/60 border border-chai-800 rounded-xl p-5 space-y-4">
        <h3 className="font-bold text-amber-200">Logos, Favicon & Background Artwork</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ImageUploadCard
            label="Website Logo (Desktop)"
            value={form.branding.logoUrl}
            fieldPath="branding.logoUrl"
            category="logo"
          />
          <ImageUploadCard
            label="Mobile Logo"
            value={form.branding.mobileLogoUrl}
            fieldPath="branding.mobileLogoUrl"
            category="logo"
          />
          <ImageUploadCard
            label="Favicon"
            value={form.branding.faviconUrl}
            fieldPath="branding.faviconUrl"
            category="logo"
          />
          <ImageUploadCard
            label="Footer Logo"
            value={form.branding.footerLogoUrl}
            fieldPath="branding.footerLogoUrl"
            category="logo"
          />
          <ImageUploadCard
            label="Default Background Artwork"
            value={form.branding.backgroundArtworkUrl}
            fieldPath="branding.backgroundArtworkUrl"
            category="scene"
          />
          <ImageUploadCard
            label="OpenGraph / Social Preview Image"
            value={form.seo.ogImageUrl}
            fieldPath="seo.ogImageUrl"
            category="artwork"
          />
        </div>
      </div>

      {/* Browser SEO Metadata */}
      <div className="bg-chai-900/60 border border-chai-800 rounded-xl p-5 space-y-3">
        <h3 className="font-bold text-amber-200">Browser & SEO Metadata</h3>
        <div>
          <label className="block text-chai-300 mb-1">Meta Title</label>
          <input
            type="text"
            value={form.seo.title}
            onChange={(e) => setForm({ ...form, seo: { ...form.seo, title: e.target.value } })}
            className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="block text-chai-300 mb-1">Meta Description</label>
          <textarea
            rows={2}
            value={form.seo.description}
            onChange={(e) =>
              setForm({ ...form, seo: { ...form.seo, description: e.target.value } })
            }
            className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
          />
        </div>
      </div>

      {/* Developer Profile & Links */}
      <div className="bg-chai-900/60 border border-chai-800 rounded-xl p-5 space-y-4">
        <h3 className="font-bold text-amber-200">Developer Profile & Contact</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-chai-300 mb-1">Developer Name</label>
            <input
              type="text"
              value={form.developer.name}
              onChange={(e) =>
                setForm({ ...form, developer: { ...form.developer, name: e.target.value } })
              }
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-chai-300 mb-1">Role / Title</label>
            <input
              type="text"
              value={form.developer.role}
              onChange={(e) =>
                setForm({ ...form, developer: { ...form.developer, role: e.target.value } })
              }
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-chai-300 mb-1">GitHub URL</label>
            <input
              type="url"
              value={form.developer.github}
              onChange={(e) =>
                setForm({ ...form, developer: { ...form.developer, github: e.target.value } })
              }
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-chai-300 mb-1">LinkedIn URL</label>
            <input
              type="url"
              value={form.developer.linkedin}
              onChange={(e) =>
                setForm({ ...form, developer: { ...form.developer, linkedin: e.target.value } })
              }
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-chai-300 mb-1">Developer Email</label>
            <input
              type="email"
              value={form.developer.email}
              onChange={(e) =>
                setForm({ ...form, developer: { ...form.developer, email: e.target.value } })
              }
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-chai-300 mb-1">Portfolio URL</label>
            <input
              type="url"
              value={form.developer.portfolio}
              onChange={(e) =>
                setForm({ ...form, developer: { ...form.developer, portfolio: e.target.value } })
              }
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
            />
          </div>
        </div>
        <div>
          <label className="block text-chai-300 mb-1">Developer Bio</label>
          <textarea
            rows={2}
            value={form.developer.bio}
            onChange={(e) =>
              setForm({ ...form, developer: { ...form.developer, bio: e.target.value } })
            }
            className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
          />
        </div>
      </div>

      {/* Social Links */}
      <div className="bg-chai-900/60 border border-chai-800 rounded-xl p-5 space-y-3">
        <h3 className="font-bold text-amber-200">Social Media & Contact Links</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Instagram URL"
            value={form.socialLinks.instagram}
            onChange={(e) =>
              setForm({
                ...form,
                socialLinks: { ...form.socialLinks, instagram: e.target.value },
              })
            }
            className="bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
          />
          <input
            type="text"
            placeholder="YouTube Channel URL"
            value={form.socialLinks.youtube}
            onChange={(e) =>
              setForm({
                ...form,
                socialLinks: { ...form.socialLinks, youtube: e.target.value },
              })
            }
            className="bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
          />
          <input
            type="text"
            placeholder="Twitter / X URL"
            value={form.socialLinks.twitter}
            onChange={(e) =>
              setForm({
                ...form,
                socialLinks: { ...form.socialLinks, twitter: e.target.value },
              })
            }
            className="bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
          />
          <input
            type="text"
            placeholder="Spotify Profile URL"
            value={form.socialLinks.spotify}
            onChange={(e) =>
              setForm({
                ...form,
                socialLinks: { ...form.socialLinks, spotify: e.target.value },
              })
            }
            className="bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
          />
        </div>
      </div>
    </form>
  );
}
