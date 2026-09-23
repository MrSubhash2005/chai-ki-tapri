"use client";

import React, { useState } from "react";
import { X, Send, MessageSquare, Check, Loader2, Coffee } from "lucide-react";

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FeedbackModal({ isOpen, onClose }: FeedbackModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError("Please write your message / thoughts.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          rating,
          message: message.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit feedback");
      }

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
        setName("");
        setEmail("");
        setMessage("");
      }, 2200);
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
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-amber-200">चाय पे चर्चा (Feedback & Thoughts)</h3>
            <p className="text-xs text-chai-300">टपरी का माहौल कैसा लगा? हमें ज़रूर बताएं।</p>
          </div>
        </div>

        {success ? (
          <div className="py-8 text-center space-y-2">
            <div className="w-12 h-12 bg-emerald-600/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/40">
              <Check className="w-6 h-6" />
            </div>
            <p className="font-semibold text-white text-sm">आपकी राय मिल गई!</p>
            <p className="text-xs text-chai-300">टपरी पर आने का बहुत-बहुत शुक्रिया ☕</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            {error && <p className="text-rose-400 text-xs">{error}</p>}

            <div>
              <label className="block text-chai-200 font-medium mb-1">
                चाय का मज़ा (Rating in Chai Glasses)
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setRating(num)}
                    className={`flex-1 py-1.5 rounded-lg border flex items-center justify-center gap-1 transition ${
                      rating >= num
                        ? "bg-amber-600/40 border-amber-500 text-amber-300 font-bold"
                        : "bg-chai-950 border-chai-800 text-chai-500"
                    }`}
                  >
                    <span>☕</span>
                    <span className="text-[10px]">{num}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-chai-200 font-medium mb-1">Your Name (Optional)</label>
              <input
                type="text"
                placeholder="टपरी यार (Tapri Yaar)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white placeholder-chai-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-chai-200 font-medium mb-1">Email (Optional)</label>
              <input
                type="email"
                placeholder="aapka.naam@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white placeholder-chai-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-chai-200 font-medium mb-1">Message / Suggestion *</label>
              <textarea
                required
                rows={3}
                placeholder="टपरी पर और कौन से गाने या सीन होने चाहिए? अपनी बात लिखिए..."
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
              <span>चर्चा साझा करें (Send Feedback)</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
