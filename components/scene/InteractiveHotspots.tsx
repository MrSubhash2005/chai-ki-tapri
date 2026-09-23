"use client";

import React, { useState } from "react";
import {
  Lightbulb,
  CloudRain,
  Coffee,
  Radio,
  Flame,
  Volume2,
  Check,
} from "lucide-react";
import { tapriAudio } from "@/lib/audio/ambientSynth";

interface InteractiveHotspotsProps {
  bulbState: "on" | "dim" | "off";
  onToggleBulb: () => void;
  rainIntensity: "off" | "light" | "medium" | "heavy";
  onToggleRain: () => void;
  onToggleRadio: () => void;
  onChaiTap: () => void;
}

export function InteractiveHotspots({
  bulbState,
  onToggleBulb,
  rainIntensity,
  onToggleRain,
  onToggleRadio,
  onChaiTap,
}: InteractiveHotspotsProps) {
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastTimeout, setToastTimeout] = useState<any>(null);

  const showToast = (msg: string) => {
    if (toastTimeout) clearTimeout(toastTimeout);
    setToastMsg(msg);
    const t = setTimeout(() => setToastMsg(null), 2500);
    setToastTimeout(t);
  };

  const handleChaiClick = () => {
    onChaiTap();
    showToast("चाय गरम है भाई ☕ (Chai garam hai bhai!)");
  };

  const handleKettleClick = () => {
    if (tapriAudio) {
      tapriAudio.playKettlePuff(0.5);
    }
    showToast("केतली खौल रही है! 🫖 (Kettle is simmering)");
  };

  return (
    <>
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-bounce">
          <div className="tapri-glass px-5 py-2.5 rounded-full border border-amber-500/50 shadow-bulb text-amber-200 text-xs font-semibold font-devanagari flex items-center gap-2">
            <Coffee className="w-4 h-4 text-amber-400" />
            <span>{toastMsg}</span>
          </div>
        </div>
      )}

      {/* Floating Interactive Controls Dock (Bottom Left / Ambient Quick Switcher) */}
      <div className="fixed bottom-24 left-4 z-30 flex flex-col gap-2 select-none">
        {/* Interactive Bulb Switch */}
        <button
          onClick={() => {
            onToggleBulb();
            showToast(
              bulbState === "on"
                ? "बल्ब धीमा कर दिया (Bulb Dimmed)"
                : bulbState === "dim"
                ? "बल्ब बुझा दिया (Bulb Off)"
                : "बल्ब जला दिया (Bulb On)"
            );
          }}
          title="Interactive Bulb (Shortkey: L)"
          className={`group flex items-center gap-2.5 px-3 py-2 rounded-xl border backdrop-blur-md transition-all shadow-md ${
            bulbState === "on"
              ? "bg-amber-600/30 border-amber-500/60 text-amber-300 shadow-bulb"
              : bulbState === "dim"
              ? "bg-amber-950/40 border-amber-700/40 text-amber-400/80 shadow-dim-glow"
              : "bg-zinc-900/60 border-zinc-800 text-zinc-400"
          }`}
        >
          <Lightbulb
            className={`w-4 h-4 transition ${
              bulbState === "on"
                ? "text-amber-300 fill-amber-300 animate-pulse"
                : bulbState === "dim"
                ? "text-amber-500 fill-amber-600/40"
                : "text-zinc-500"
            }`}
          />
          <span className="text-[11px] font-medium hidden sm:inline">
            Bulb: <span className="uppercase font-bold">{bulbState}</span>
          </span>
        </button>

        {/* Interactive Rain Switch */}
        <button
          onClick={() => {
            onToggleRain();
            showToast(
              rainIntensity === "off"
                ? "रिमझिम बारिश शुरू (Light Rain)"
                : rainIntensity === "light"
                ? "तेज़ बारिश (Heavy Rain)"
                : "बारिश थम गई (Rain Off)"
            );
          }}
          title="Interactive Rain (Shortkey: R)"
          className={`group flex items-center gap-2.5 px-3 py-2 rounded-xl border backdrop-blur-md transition-all shadow-md ${
            rainIntensity !== "off"
              ? "bg-blue-600/30 border-blue-500/60 text-blue-300 shadow-[0_0_20px_rgba(59,130,246,0.3)]"
              : "bg-zinc-900/60 border-zinc-800 text-zinc-400"
          }`}
        >
          <CloudRain
            className={`w-4 h-4 transition ${
              rainIntensity !== "off" ? "text-blue-300 animate-bounce" : "text-zinc-500"
            }`}
          />
          <span className="text-[11px] font-medium hidden sm:inline">
            Rain: <span className="uppercase font-bold">{rainIntensity}</span>
          </span>
        </button>

        {/* Hot Chai Glass Button */}
        <button
          onClick={handleChaiClick}
          title="Garam Chai (Tap for fresh steam!)"
          className="group flex items-center gap-2.5 px-3 py-2 rounded-xl border border-amber-800/40 bg-chai-900/60 hover:bg-amber-900/40 text-amber-200 backdrop-blur-md transition shadow-md"
        >
          <Coffee className="w-4 h-4 text-amber-400 group-hover:scale-110 transition" />
          <span className="text-[11px] font-medium hidden sm:inline">
            कटिंग चाय ☕
          </span>
        </button>

        {/* Simmering Kettle Button */}
        <button
          onClick={handleKettleClick}
          title="Simmering Kettle"
          className="group flex items-center gap-2.5 px-3 py-2 rounded-xl border border-amber-800/40 bg-chai-900/60 hover:bg-amber-900/40 text-amber-200 backdrop-blur-md transition shadow-md"
        >
          <Flame className="w-4 h-4 text-orange-400 group-hover:scale-110 transition" />
          <span className="text-[11px] font-medium hidden sm:inline">
            खौलती केतली 🫖
          </span>
        </button>
      </div>
    </>
  );
}
