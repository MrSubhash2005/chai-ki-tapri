"use client";

import React, { useState } from "react";
import { RainCanvas } from "./RainCanvas";
import { InteractiveHotspots } from "./InteractiveHotspots";

interface SceneEngineProps {
  currentScene: {
    slug: string;
    name: string;
    backgroundImage: string;
    lighting?: any;
    rain?: any;
  };
  bulbState: "on" | "dim" | "off";
  onToggleBulb: () => void;
  rainIntensity: "off" | "light" | "medium" | "heavy";
  onToggleRain: () => void;
  onToggleRadio: () => void;
}

export function SceneEngine({
  currentScene,
  bulbState,
  onToggleBulb,
  rainIntensity,
  onToggleRain,
  onToggleRadio,
}: SceneEngineProps) {
  const [steamExtra, setSteamExtra] = useState(false);

  const handleChaiTap = () => {
    setSteamExtra(true);
    setTimeout(() => setSteamExtra(false), 4000);
  };

  // Compute CSS filter based on bulb state
  const getSceneFilter = () => {
    if (bulbState === "off") {
      return "brightness(0.35) contrast(1.25) saturate(0.8)";
    }
    if (bulbState === "dim") {
      return "brightness(0.65) contrast(1.1) sepia(0.2)";
    }
    return "brightness(1) contrast(1.05)";
  };

  return (
    <div className="relative w-full h-screen overflow-hidden select-none bg-chai-950">
      {/* Background Image with Lighting Filter */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-out"
        style={{
          backgroundImage: `url(${currentScene.backgroundImage || "/scenes/main-tapri.jpg"})`,
          filter: getSceneFilter(),
        }}
      />

      {/* Cinematic Vignette & Ambient Color Grading */}
      <div className="absolute inset-0 bg-radial-vignette pointer-events-none z-10 opacity-70" />

      {/* Warm Ambient Bulb Glow Layer (changes dynamically with bulb) */}
      <div
        className={`absolute inset-0 pointer-events-none z-10 transition-opacity duration-700 ${
          bulbState === "on"
            ? "opacity-60 bg-[radial-gradient(ellipse_at_top,_rgba(255,176,58,0.22)_0%,_transparent_70%)]"
            : bulbState === "dim"
            ? "opacity-30 bg-[radial-gradient(ellipse_at_top,_rgba(255,140,20,0.15)_0%,_transparent_60%)]"
            : "opacity-0"
        }`}
      />

      {/* Hanging Filament Bulb (Top Center) */}
      <div
        onClick={onToggleBulb}
        title="Tap to toggle Bulb"
        className="absolute top-0 left-1/2 -translate-x-1/2 z-25 cursor-pointer group flex flex-col items-center select-none"
      >
        {/* Wire */}
        <div className="w-0.5 h-16 bg-gradient-to-b from-black to-zinc-800" />
        {/* Brass Socket */}
        <div className="w-3.5 h-4 bg-amber-900 border border-amber-700/60 rounded-t-sm" />
        {/* Glass Bulb */}
        <div
          className={`w-7 h-10 rounded-b-full border transition-all duration-500 relative flex items-center justify-center ${
            bulbState === "on"
              ? "bg-amber-200/90 border-amber-300 shadow-bulb"
              : bulbState === "dim"
              ? "bg-amber-600/50 border-amber-500 shadow-dim-glow"
              : "bg-zinc-800/60 border-zinc-700"
          }`}
        >
          {/* Inner Filament */}
          <div
            className={`w-1.5 h-3 rounded-full transition-all duration-300 ${
              bulbState === "on"
                ? "bg-white shadow-[0_0_8px_#FFF]"
                : bulbState === "dim"
                ? "bg-amber-400"
                : "bg-zinc-600"
            }`}
          />
        </div>
      </div>

      {/* Chai Glass Steam Effect (Subtle rising steam particles) */}
      <div className="absolute bottom-28 right-1/4 pointer-events-none z-20 flex flex-col items-center">
        <div className="relative w-8 h-16">
          <div className="steam-particle absolute bottom-0 left-2 w-3 h-8 rounded-full bg-white/20 blur-[3px]" />
          <div className="steam-particle absolute bottom-2 left-4 w-4 h-10 rounded-full bg-amber-100/25 blur-[4px] delay-300" />
          {steamExtra && (
            <>
              <div className="steam-particle absolute bottom-0 left-1 w-5 h-12 rounded-full bg-white/35 blur-[3px]" />
              <div className="steam-particle absolute bottom-1 left-3 w-6 h-14 rounded-full bg-amber-200/30 blur-[4px]" />
            </>
          )}
        </div>
      </div>

      {/* Canvas Rain Engine */}
      <RainCanvas intensity={rainIntensity} />

      {/* Interactive Controls Overlay */}
      <InteractiveHotspots
        bulbState={bulbState}
        onToggleBulb={onToggleBulb}
        rainIntensity={rainIntensity}
        onToggleRain={onToggleRain}
        onToggleRadio={onToggleRadio}
        onChaiTap={handleChaiTap}
      />
    </div>
  );
}
