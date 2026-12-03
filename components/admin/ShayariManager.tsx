"use client";

import React, { useState } from "react";
import { Quote, Plus, Edit2, Trash2, Sparkles, Check, X, Calendar, Loader2 } from "lucide-react";

interface ShayariManagerProps {
  shayariList: any[];
  moods: any[];
  onRefresh: () => Promise<void>;
}

export function ShayariManager({ shayariList, moods, onRefresh }: ShayariManagerProps) {
  const [editing, setEditing] = useState<any | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    textHindi: "",
    textEnglish: "",
    poet: "— Chai Ki Tapri",
    moodSlug: "all",
    isDaily: false,
    scheduledDate: "",
    isAiGenerated: false,
    active: true,
  });

  const openAdd = () => {
    setIsAdding(true);
    setEditing(null);
    setForm({
      textHindi: "",
      textEnglish: "",
      poet: "— Chai Ki Tapri",
      moodSlug: "all",
      isDaily: false,
      scheduledDate: "",
      isAiGenerated: false,
      active: true,
    });
    setError(null);
  };

  const openEdit = (sh: any) => {
    setEditing(sh);
    setIsAdding(false);
    setForm({
      textHindi: sh.textHindi || "",
      textEnglish: sh.textEnglish || "",
      poet: sh.poet || "— Chai Ki Tapri",
      moodSlug: sh.moodSlug || "all",
      isDaily: Boolean(sh.isDaily),
      scheduledDate: sh.scheduledDate || "",
      isAiGenerated: Boolean(sh.isAiGenerated),
      active: sh.active ?? true,
    });
    setError(null);
  };

  const handleGenerateAi = async () => {
    try {
      setGenerating(true);
      setError(null);
      const res = await fetch("/api/admin/shayari/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood: form.moodSlug }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to generate");
      setForm((prev) => ({
        ...prev,
        textHindi: data.suggestion.textHindi,
        textEnglish: data.suggestion.textEnglish || "",
        poet: "— Chai Ki Tapri AI",
        isAiGenerated: true,
      }));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      const url = editing ? `/api/admin/shayari/${editing._id}` : "/api/admin/shayari";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to save Shayari");
      setEditing(null);
      setIsAdding(false);
      await onRefresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (sh: any) => {
    await fetch(`/api/admin/shayari/${sh._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !sh.active }),
    });
    await onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this Shayari?")) return;
    await fetch(`/api/admin/shayari/${id}`, { method: "DELETE" });
    await onRefresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-amber-200 flex items-center gap-2">
            <Quote className="w-4 h-4 text-amber-400" />
            <span>Aaj Ki Shayari ({shayariList.length})</span>
          </h2>
          <p className="text-xs text-chai-400">
            Schedule daily poetry, assign moods, or review AI-suggested lines.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-lg text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Add Shayari</span>
        </button>
      </div>

      {(isAdding || editing) && (
        <form
          onSubmit={handleSave}
          className="bg-chai-900/90 border border-amber-500/30 rounded-xl p-5 space-y-4 text-xs"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-amber-200">
              {editing ? "Edit Shayari" : "Add Shayari"}
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleGenerateAi}
                disabled={generating}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600/25 border border-amber-500/40 text-amber-300 hover:bg-amber-600/40"
              >
                {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>AI Suggest</span>
              </button>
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
          </div>
          {error && <p className="text-rose-400">{error}</p>}

          <div>
            <label className="block text-chai-300 mb-1">Hindi Shayari *</label>
            <textarea
              required
              rows={2}
              value={form.textHindi}
              onChange={(e) => setForm({ ...form, textHindi: e.target.value })}
              className="w-full bg-chai-950 border border-chai-800 rounded px-3 py-2 text-amber-100 font-devanagari"
            />
          </div>

          <div>
            <label className="block text-chai-300 mb-1">English Translation (Optional)</label>
            <input
              type="text"
              value={form.textEnglish}
              onChange={(e) => setForm({ ...form, textEnglish: e.target.value })}
              className="w-full bg-chai-950 border border-chai-800 rounded px-3 py-2 text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-chai-300 mb-1">Attribution / Poet</label>
              <input
                type="text"
                value={form.poet}
                onChange={(e) => setForm({ ...form, poet: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="block text-chai-300 mb-1">Assigned Mood</label>
              <select
                value={form.moodSlug}
                onChange={(e) => setForm({ ...form, moodSlug: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-chai-200"
              >
                {moods.map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-chai-300 mb-1">Schedule Daily Date</label>
              <input
                type="date"
                value={form.scheduledDate}
                onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
                className="w-full bg-chai-950 border border-chai-800 rounded px-2.5 py-1.5 text-white"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex gap-4">
              <label className="inline-flex items-center gap-1.5 text-amber-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isDaily}
                  onChange={(e) => setForm({ ...form, isDaily: e.target.checked })}
                />
                <span>Featured Daily</span>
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
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-white px-5 py-2 rounded-lg font-semibold"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : "Approve & Save"}</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-3">
        {shayariList.map((sh) => (
          <div
            key={sh._id}
            className="bg-chai-900/60 border border-chai-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <p className="font-devanagari text-sm text-amber-100">&ldquo;{sh.textHindi}&rdquo;</p>
              {sh.textEnglish && <p className="text-xs text-chai-400 italic">{sh.textEnglish}</p>}
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-amber-400">
                <span>{sh.poet}</span>
                <span className="px-2 py-0.5 rounded bg-amber-950/70 border border-amber-800/40 text-[10px]">
                  {sh.moodSlug}
                </span>
                {sh.scheduledDate && (
                  <span className="inline-flex items-center gap-1 text-sky-300">
                    <Calendar className="w-3 h-3" /> {sh.scheduledDate}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleToggleActive(sh)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                  sh.active
                    ? "bg-emerald-950/70 text-emerald-400 border border-emerald-800/50"
                    : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {sh.active ? "Active" : "Hidden"}
              </button>
              <button
                onClick={() => openEdit(sh)}
                className="p-1.5 text-chai-300 hover:text-amber-300 rounded"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDelete(sh._id)}
                className="p-1.5 text-chai-400 hover:text-rose-400 rounded"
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
