"use client";

import React, { useState } from "react";
import { X, Send, Music, Check, Loader2 } from "lucide-react";

interface SuggestSongModalProps {
  isOpen: boolean;
  onClose: () => void;
  moods: any[];
}

export function SuggestSongModal({ isOpen, onClose, moods }: SuggestSongModalProps) {
  const [url, setUrl] = useState("");
  const [songName, setSongName] = useState("");
  const [selectedMood, setSelectedMood] = useState("all");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      setError("Please provide a song link (YouTube or Spotify)");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: url.trim(),
          songName: songName.trim(),
          mood: selectedMood,
          message: message.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit");
      }

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
        setUrl("");
        setSongName("");
        setMessage("");
      }, 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-chai-900 border border-chai-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-chai-400 hover:text-white p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-600/25 border border-amber-500/40 text-amber-300 flex items-center justify-center">
            <Music className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-amber-200">गाने की फ़रमाइश (Suggest a Song)</h3>
            <p className="text-xs text-chai-300">टपरी के रेडियो में अपना पसंदीदा नगमा शामिल कराएं</p>
          </div>
        </div>

        {success ? (
          <div className="py-8 text-center space-y-2">
            <div className="w-12 h-12 bg-emerald-600/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/40">
              <Check className="w-6 h-6" />
            </div>
            <p className="font-semibold text-white text-sm">फ़रमाइश दर्ज कर ली गई है!</p>
            <p className="text-xs text-chai-300">जल्द ही यह गाना टपरी के रेडियो पर गूंजेगा ☕</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            {error && <p className="text-rose-400 text-xs">{error}</p>}

            <div>
              <label className="block text-chai-200 font-medium mb-1">Song URL (YouTube or Spotify) *</label>
              <input
                type="url"
                required
                placeholder="https://www.youtube.com/watch?v=..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white placeholder-chai-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-chai-200 font-medium mb-1">Song Name (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Pal Pal Dil Ke Paas"
                value={songName}
                onChange={(e) => setSongName(e.target.value)}
                className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white placeholder-chai-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-chai-200 font-medium mb-1">Mood</label>
              <select
                value={selectedMood}
                onChange={(e) => setSelectedMood(e.target.value)}
                className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-chai-200 focus:outline-none focus:border-amber-500"
              >
                {moods.map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.name} ({m.displayNameHindi})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-chai-200 font-medium mb-1">A message for the chaiwala (Optional)</label>
              <textarea
                rows={2}
                placeholder="Yeh gaana meri college ki yadon se juda hai..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white placeholder-chai-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 disabled:opacity-50 text-white py-2.5 rounded-lg font-semibold shadow-md transition"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>फ़रमाइश भेजें (Submit Suggestion)</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
