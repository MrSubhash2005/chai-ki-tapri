"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Shuffle,
  Repeat,
  Radio,
  Sliders,
  CloudRain,
  Music,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from "lucide-react";
import { tapriAudio } from "@/lib/audio/ambientSynth";

interface Song {
  _id: string;
  title: string;
  artist: string;
  sourceType: string;
  sourceId: string;
  sourceUrl: string;
  thumbnailUrl?: string;
  moods?: string[];
  era?: string;
}

interface VintageRadioDockProps {
  currentSong: Song | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrevious: () => void;
  isShuffle: boolean;
  onToggleShuffle: () => void;
  isRepeat: boolean;
  onToggleRepeat: () => void;
  rainIntensity: "off" | "light" | "medium" | "heavy";
}

export function VintageRadioDock({
  currentSong,
  isPlaying,
  onTogglePlay,
  onNext,
  onPrevious,
  isShuffle,
  onToggleShuffle,
  isRepeat,
  onToggleRepeat,
  rainIntensity,
}: VintageRadioDockProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [musicVolume, setMusicVolume] = useState(80);
  const [ambientVolume, setAmbientVolume] = useState(40);
  const [isMuted, setIsMuted] = useState(false);

  // Hidden YouTube IFrame ref
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // Sync ambient synthesizer volume
  useEffect(() => {
    if (tapriAudio) {
      tapriAudio.setMasterAmbientVolume(isMuted ? 0 : ambientVolume / 100);
      tapriAudio.setRain(rainIntensity, ambientVolume / 100);
    }
  }, [ambientVolume, rainIntensity, isMuted]);

  // Send message to YouTube player iframe when isPlaying or volume changes
  useEffect(() => {
    if (!iframeRef.current || !currentSong || currentSong.sourceType !== "youtube") return;
    try {
      const msg = isPlaying
        ? JSON.stringify({ event: "command", func: "playVideo", args: "" })
        : JSON.stringify({ event: "command", func: "pauseVideo", args: "" });
      iframeRef.current.contentWindow?.postMessage(msg, "*");

      const volMsg = JSON.stringify({
        event: "command",
        func: "setVolume",
        args: [isMuted ? 0 : musicVolume],
      });
      iframeRef.current.contentWindow?.postMessage(volMsg, "*");
    } catch (e) {
      // Ignored
    }
  }, [isPlaying, musicVolume, isMuted, currentSong]);

  if (!currentSong) return null;

  return (
    <>
      {/* Hidden YouTube Official Embed Player */}
      {currentSong.sourceType === "youtube" && (
        <div className="hidden pointer-events-none">
          <iframe
            ref={iframeRef}
            src={`https://www.youtube-nocookie.com/embed/${currentSong.sourceId}?enablejsapi=1&autoplay=1&controls=0&origin=${
              typeof window !== "undefined" ? window.location.origin : ""
            }`}
            title="Tapri Music Player"
            allow="autoplay; encrypted-media"
          />
        </div>
      )}

      {/* Main Vintage Radio Player Dock */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-full max-w-2xl px-4 select-none">
        <div className="tapri-wood-panel rounded-2xl border-2 border-amber-800/80 shadow-2xl backdrop-blur-xl overflow-hidden transition-all">
          {/* Expanded Vintage Radio Tuning Dial Header */}
          {isExpanded && (
            <div className="p-4 border-b border-amber-900/60 bg-gradient-to-b from-[#24130A] to-[#1A0D07]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-amber-400 animate-radio-glow" />
                  <span className="text-xs font-mono font-bold tracking-widest text-amber-300">
                    PHILIPS • VALVE RADIO MW / SW
                  </span>
                </div>
                <button
                  onClick={() => setIsExpanded(false)}
                  className="text-chai-400 hover:text-white p-1 rounded hover:bg-chai-900"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              {/* Radio Frequency Scale & Needle */}
              <div className="relative h-9 bg-zinc-950 rounded-lg border border-amber-800/60 flex items-center px-4 overflow-hidden shadow-inner">
                <div className="w-full flex justify-between text-[9px] font-mono text-amber-600/80 tracking-widest">
                  <span>550</span>
                  <span>700</span>
                  <span>900</span>
                  <span>1100</span>
                  <span>1400</span>
                  <span>1600 KHz</span>
                </div>
                {/* Vintage Tuning Needle (Moves with music playing) */}
                <div
                  className={`absolute top-0 bottom-0 w-1 bg-rose-500 shadow-[0_0_8px_#F43F5E] transition-all duration-1000 ${
                    isPlaying ? "left-1/2" : "left-1/3"
                  }`}
                />
              </div>

              {/* Multi-Channel Volume Sliders (Music & Ambience) */}
              <div className="grid grid-cols-2 gap-4 mt-4 pt-3 border-t border-amber-900/40 text-xs">
                {/* Music Volume */}
                <div className="space-y-1">
                  <div className="flex justify-between text-chai-300 text-[11px]">
                    <span className="flex items-center gap-1.5">
                      <Music className="w-3.5 h-3.5 text-amber-400" />
                      <span>गाना (Music)</span>
                    </span>
                    <span className="font-mono text-amber-300">{musicVolume}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={musicVolume}
                    onChange={(e) => setMusicVolume(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer h-1.5 bg-chai-950 rounded"
                  />
                </div>

                {/* Ambience Volume */}
                <div className="space-y-1">
                  <div className="flex justify-between text-chai-300 text-[11px]">
                    <span className="flex items-center gap-1.5">
                      <CloudRain className="w-3.5 h-3.5 text-blue-400" />
                      <span>माहौल (Rain & Kettle)</span>
                    </span>
                    <span className="font-mono text-blue-300">{ambientVolume}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={ambientVolume}
                    onChange={(e) => setAmbientVolume(Number(e.target.value))}
                    className="w-full accent-blue-500 cursor-pointer h-1.5 bg-chai-950 rounded"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Compact Radio Bottom Dock */}
          <div className="p-3 sm:p-4 flex items-center justify-between gap-3">
            {/* Song Info & Artwork */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-12 h-12 rounded-xl bg-chai-950 border border-amber-700/50 overflow-hidden relative shrink-0 cursor-pointer shadow-md group"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentSong.thumbnailUrl || "/scenes/main-tapri.jpg"}
                  alt={currentSong.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition"
                />
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                  <Radio className="w-4 h-4 text-amber-300" />
                </div>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-xs sm:text-sm text-white truncate hover:text-amber-300 transition">
                    {currentSong.title}
                  </h3>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-950/80 text-amber-300 border border-amber-700/50 hidden sm:inline">
                    {currentSong.era || "90s"}
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-chai-300 truncate mt-0.5">
                  {currentSong.artist}
                </p>
              </div>
            </div>

            {/* Playback Controls */}
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={onToggleShuffle}
                title="Shuffle"
                className={`p-2 rounded-lg transition hidden sm:inline-flex ${
                  isShuffle ? "text-amber-400 bg-amber-950/60" : "text-chai-400 hover:text-white"
                }`}
              >
                <Shuffle className="w-4 h-4" />
              </button>

              <button
                onClick={onPrevious}
                title="Previous (Arrow Left)"
                className="p-2 text-chai-300 hover:text-white rounded-lg transition active:scale-95"
              >
                <SkipBack className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Primary Play/Pause Button */}
              <button
                onClick={onTogglePlay}
                title="Play / Pause (Space)"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-chai-950 flex items-center justify-center shadow-bulb active:scale-95 transition"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 fill-chai-950" />
                ) : (
                  <Play className="w-5 h-5 fill-chai-950 ml-0.5" />
                )}
              </button>

              <button
                onClick={onNext}
                title="Next (Arrow Right)"
                className="p-2 text-chai-300 hover:text-white rounded-lg transition active:scale-95"
              >
                <SkipForward className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <button
                onClick={onToggleRepeat}
                title="Repeat"
                className={`p-2 rounded-lg transition hidden sm:inline-flex ${
                  isRepeat ? "text-amber-400 bg-amber-950/60" : "text-chai-400 hover:text-white"
                }`}
              >
                <Repeat className="w-4 h-4" />
              </button>
            </div>

            {/* Radio Expander Toggle */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                title="Tuning & Volumes"
                className="p-2 text-amber-400/90 hover:text-amber-300 bg-amber-950/50 border border-amber-800/40 rounded-xl transition flex items-center gap-1.5 text-xs"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span className="hidden md:inline text-[11px] font-medium">Radio Settings</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
