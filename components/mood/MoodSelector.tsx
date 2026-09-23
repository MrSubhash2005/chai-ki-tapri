"use client";

import React from "react";
import { Sparkles, Dices, Coffee } from "lucide-react";

interface Mood {
  slug: string;
  name: string;
  displayNameHindi: string;
}

interface MoodSelectorProps {
  moods: Mood[];
  activeMood: string;
  onSelectMood: (slug: string) => void;
  onSurpriseMe: () => void;
}

export function MoodSelector({
  moods,
  activeMood,
  onSelectMood,
  onSurpriseMe,
}: MoodSelectorProps) {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 select-none">
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none py-1">
        {/* Surprise Me Button */}
        <button
          onClick={onSurpriseMe}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white shadow-bulb hover:scale-105 active:scale-95 transition shrink-0"
        >
          <Coffee className="w-3.5 h-3.5 animate-pulse" />
          <span>☕ SURPRISE ME</span>
        </button>

        {/* Mood Pills */}
        {moods.map((m) => {
          const isActive = activeMood === m.slug;
          return (
            <button
              key={m.slug}
              onClick={() => onSelectMood(m.slug)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all shrink-0 ${
                isActive
                  ? "bg-amber-500 text-chai-950 font-bold shadow-bulb border border-amber-300"
                  : "tapri-glass text-chai-200 hover:text-white hover:border-amber-500/40 border border-chai-800/60"
              }`}
            >
              <span>{m.name}</span>
              {m.displayNameHindi && (
                <span
                  className={`text-[10px] font-devanagari opacity-80 ${
                    isActive ? "text-chai-900" : "text-amber-400"
                  }`}
                >
                  {m.displayNameHindi}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
