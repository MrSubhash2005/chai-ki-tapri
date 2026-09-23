"use client";

import React from "react";
import { X, Keyboard } from "lucide-react";

interface KeyboardHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function KeyboardHelpModal({ isOpen, onClose }: KeyboardHelpModalProps) {
  if (!isOpen) return null;

  const shortcuts = [
    { key: "Space", label: "गाना चलाएं / रोकें (Play / Pause)" },
    { key: "→ (Right Arrow)", label: "अगला गाना (Next Track)" },
    { key: "← (Left Arrow)", label: "पिछला गाना (Previous Track)" },
    { key: "M", label: "म्यूट / अनम्यूट (Mute Toggle)" },
    { key: "R", label: "बारिश चालू / बंद (Toggle Rain)" },
    { key: "L", label: "बल्ब चालू / धीमा / बंद (Toggle Bulb)" },
    { key: "S", label: "अगली शायरी (Next Shayari)" },
    { key: "Esc", label: "खिड़की बंद करें (Close Window)" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-chai-900 border border-chai-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl relative select-none">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-chai-400 hover:text-white p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-600/25 border border-amber-500/40 text-amber-300 flex items-center justify-center">
            <Keyboard className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-amber-200">कीबोर्ड शॉर्टकट (Shortcuts)</h3>
            <p className="text-[11px] text-chai-400">टपरी का आनंद बिना माउस के लें</p>
          </div>
        </div>

        <div className="space-y-2 text-xs">
          {shortcuts.map((sc) => (
            <div
              key={sc.key}
              className="flex items-center justify-between p-2 rounded-lg bg-chai-950/60 border border-chai-800/80"
            >
              <span className="text-chai-300 text-[11px]">{sc.label}</span>
              <kbd className="px-2 py-0.5 rounded bg-chai-800 text-amber-300 font-mono text-[10px] font-bold border border-chai-700">
                {sc.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
