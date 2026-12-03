"use client";

import React from "react";
import { Quote, RefreshCw } from "lucide-react";

interface ShayariData {
  textHindi: string;
  textEnglish?: string;
  poet: string;
}

interface AajKiShayariProps {
  shayari: ShayariData | null;
  onNextShayari: () => void;
}

export function AajKiShayari({ shayari, onNextShayari }: AajKiShayariProps) {
  if (!shayari) return null;

  return (
    <div className="tapri-glass rounded-2xl p-4 sm:p-5 border border-amber-500/25 shadow-tapri backdrop-blur-md max-w-xl mx-auto transition-all select-none">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Quote className="w-4 h-4 text-amber-400 rotate-180" />
          <span className="text-[11px] uppercase tracking-widest text-amber-300 font-semibold">
            आज की शायरी (Aaj Ki Shayari)
          </span>
        </div>
        <button
          onClick={onNextShayari}
          title="Next Shayari (Shortcut: S)"
          className="p-1 text-chai-400 hover:text-amber-300 transition rounded hover:bg-amber-950/40"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="my-2">
        <p className="font-devanagari text-base sm:text-lg text-amber-100 font-medium leading-relaxed tracking-wide">
          &ldquo;{shayari.textHindi}&rdquo;
        </p>
        {shayari.textEnglish && (
          <p className="text-xs text-chai-300 italic mt-1.5 opacity-90">
            {shayari.textEnglish}
          </p>
        )}
      </div>

      <div className="text-right mt-2">
        <span className="text-xs font-devanagari text-amber-400 font-semibold tracking-wider">
          {shayari.poet || "— Chai Ki Tapri"}
        </span>
      </div>
    </div>
  );
}
