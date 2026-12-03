"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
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
  ExternalLink,
} from "lucide-react";
import { tapriAudio } from "@/lib/audio/ambientSynth";

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface Song {
  _id: string;
  title: string;
  artist: string;
  sourceType: string;
  sourceId: string;
  sourceUrl: string;
  thumbnailUrl?: string;
  artworkUrl?: string;
  duration?: number;
  moods?: string[];
  era?: string;
}

interface VintageRadioDockProps {
  currentSong: Song | null;
  totalSongsCount: number;
  activeMood: string;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSetPlaying: (playing: boolean) => void;
  onNext: () => void;
  onPrevious: () => void;
  isShuffle: boolean;
  onToggleShuffle: () => void;
  isRepeat: boolean;
  onToggleRepeat: () => void;
  rainIntensity: "off" | "light" | "medium" | "heavy";
  defaultMusicVolume?: number;
  defaultAmbientVolume?: number;
  onSuggestSong?: () => void;
  onResetMood?: () => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function VintageRadioDock({
  currentSong,
  totalSongsCount,
  activeMood,
  isPlaying,
  onTogglePlay,
  onSetPlaying,
  onNext,
  onPrevious,
  isShuffle,
  onToggleShuffle,
  isRepeat,
  onToggleRepeat,
  rainIntensity,
  defaultMusicVolume = 80,
  defaultAmbientVolume = 40,
  onSuggestSong,
  onResetMood,
}: VintageRadioDockProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [musicVolume, setMusicVolume] = useState(defaultMusicVolume);
  const [ambientVolume, setAmbientVolume] = useState(defaultAmbientVolume);
  const [isMuted, setIsMuted] = useState(false);

  // Real-time Playline state
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);

  // Refs for YouTube IFrame API & HTML5 Audio
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<any>(null);
  const ytReadyRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const latestStateRef = useRef({
    isPlaying,
    isRepeat,
    musicVolume,
    isMuted,
    currentSong,
  });

  latestStateRef.current = {
    isPlaying,
    isRepeat,
    musicVolume,
    isMuted,
    currentSong,
  };

  useEffect(() => {
    setMusicVolume(defaultMusicVolume);
  }, [defaultMusicVolume]);

  useEffect(() => {
    setAmbientVolume(defaultAmbientVolume);
  }, [defaultAmbientVolume]);

  // Sync ambient synthesizer volume
  useEffect(() => {
    if (tapriAudio) {
      tapriAudio.setMasterAmbientVolume(isMuted ? 0 : ambientVolume / 100);
      tapriAudio.setRain(rainIntensity, ambientVolume / 100);
    }
  }, [ambientVolume, rainIntensity, isMuted]);

  // Reset playline when song changes
  useEffect(() => {
    setCurrentTime(0);
    setDuration(currentSong?.duration || 0);
  }, [currentSong?._id, currentSong?.duration]);

  // Initialize official YouTube IFrame Player API once
  const initYouTubePlayer = useCallback(
    (videoId: string) => {
      if (!ytContainerRef.current || !window.YT?.Player) return;
      if (ytPlayerRef.current) return;

      ytPlayerRef.current = new window.YT.Player(ytContainerRef.current, {
        height: "1",
        width: "1",
        videoId,
        playerVars: {
          autoplay: 0, // NEVER autoplay on mount
          controls: 0,
          disablekb: 1,
          modestbranding: 1,
          rel: 0,
          enablejsapi: 1,
          origin: typeof window !== "undefined" ? window.location.origin : "",
        },
        events: {
          onReady: (event: any) => {
            ytReadyRef.current = true;
            const st = latestStateRef.current;
            event.target.setVolume(st.isMuted ? 0 : st.musicVolume);
            const dur = event.target.getDuration?.() || 0;
            if (dur > 0) setDuration(dur);
            // Only play if user explicitly initiated playback
            if (st.isPlaying) {
              event.target.playVideo();
            }
          },
          onStateChange: (event: any) => {
            const YTState = window.YT?.PlayerState;
            if (!YTState) return;
            if (event.data === YTState.PLAYING) {
              const dur = event.target.getDuration?.() || 0;
              if (dur > 0) setDuration(dur);
              onSetPlaying(true);
            } else if (event.data === YTState.ENDED) {
              if (latestStateRef.current.isRepeat) {
                event.target.seekTo(0, true);
                event.target.playVideo();
              } else {
                onNext();
              }
            }
          },
        },
      });
    },
    [onNext, onSetPlaying]
  );

  useEffect(() => {
    if (!currentSong || currentSong.sourceType !== "youtube") return;
    if (typeof window === "undefined") return;

    if (window.YT?.Player) {
      if (!ytPlayerRef.current) {
        initYouTubePlayer(currentSong.sourceId);
      }
      return;
    }

    // Load YouTube IFrame API script once
    const existingScript = document.getElementById("youtube-iframe-api");
    if (!existingScript) {
      const tag = document.createElement("script");
      tag.id = "youtube-iframe-api";
      tag.src = "https://www.youtube.com/iframe_api";
      document.body.appendChild(tag);
    }

    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevCallback) prevCallback();
      if (latestStateRef.current.currentSong?.sourceType === "youtube") {
        initYouTubePlayer(latestStateRef.current.currentSong.sourceId);
      }
    };
  }, [currentSong, initYouTubePlayer]);

  // Cue or load video when track changes — strictly respecting isPlaying (no forced autoplay!)
  useEffect(() => {
    if (!currentSong || currentSong.sourceType !== "youtube") {
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          ytPlayerRef.current.pauseVideo();
        } catch {
          // Ignore
        }
      }
      return;
    }

    if (ytPlayerRef.current && ytReadyRef.current) {
      try {
        if (isPlaying) {
          ytPlayerRef.current.loadVideoById(currentSong.sourceId);
        } else {
          ytPlayerRef.current.cueVideoById(currentSong.sourceId);
        }
      } catch {
        // Ignore
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSong?._id, currentSong?.sourceId, currentSong?.sourceType]);

  // Control YouTube play/pause & volume when toggled by user
  useEffect(() => {
    if (!currentSong || currentSong.sourceType !== "youtube") return;
    if (!ytPlayerRef.current || !ytReadyRef.current) return;

    try {
      ytPlayerRef.current.setVolume(isMuted ? 0 : musicVolume);
      if (isPlaying) {
        ytPlayerRef.current.playVideo();
      } else {
        ytPlayerRef.current.pauseVideo();
      }
    } catch {
      // Ignore
    }
  }, [isPlaying, musicVolume, isMuted, currentSong]);

  // Control HTML5 <audio> playback when sourceType === "audio"
  useEffect(() => {
    const el = audioRef.current;
    if (!el || !currentSong || currentSong.sourceType !== "audio") return;
    el.volume = isMuted ? 0 : musicVolume / 100;
    if (isPlaying) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [isPlaying, musicVolume, isMuted, currentSong]);

  // Poll YouTube currentTime & duration while playing so playline updates smoothly
  useEffect(() => {
    if (!isPlaying || !currentSong || currentSong.sourceType !== "youtube") return;

    const timer = setInterval(() => {
      if (isSeeking || !ytPlayerRef.current || !ytReadyRef.current) return;
      try {
        const ct = ytPlayerRef.current.getCurrentTime?.();
        const dur = ytPlayerRef.current.getDuration?.();
        if (typeof ct === "number" && !Number.isNaN(ct)) setCurrentTime(ct);
        if (typeof dur === "number" && dur > 0) setDuration(dur);
      } catch {
        // Ignore
      }
    }, 500);

    return () => clearInterval(timer);
  }, [isPlaying, isSeeking, currentSong]);

  const handleSeekChange = (newTime: number) => {
    setIsSeeking(true);
    setCurrentTime(newTime);
  };

  const handleSeekCommit = (newTime: number) => {
    setIsSeeking(false);
    setCurrentTime(newTime);
    if (currentSong?.sourceType === "youtube" && ytPlayerRef.current && ytReadyRef.current) {
      try {
        ytPlayerRef.current.seekTo(newTime, true);
      } catch {
        // Ignore
      }
    } else if (currentSong?.sourceType === "audio" && audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  // Standby Empty-Library Radio State
  if (!currentSong) {
    return (
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-full max-w-2xl px-4 select-none">
        <div className="tapri-wood-panel rounded-2xl border-2 border-amber-800/70 shadow-2xl backdrop-blur-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-chai-950 border border-amber-700/50 flex items-center justify-center shrink-0">
              <Radio className="w-5 h-5 text-amber-400/80" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-amber-200 font-devanagari">
                {totalSongsCount === 0
                  ? "टपरी का रेडियो तैयार है ☕"
                  : "इस मूड में अभी कोई गाना नहीं है"}
              </p>
              <p className="text-[11px] text-chai-300 truncate">
                {totalSongsCount === 0
                  ? "No songs added yet — add tracks via Admin or suggest your favourite."
                  : `No active tracks found for "${activeMood}".`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {totalSongsCount > 0 && onResetMood && (
              <button
                onClick={onResetMood}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold transition"
              >
                Show ALL
              </button>
            )}
            {onSuggestSong && (
              <button
                onClick={onSuggestSong}
                className="px-3 py-1.5 rounded-lg bg-chai-950 border border-amber-600/50 hover:border-amber-400 text-amber-200 text-xs font-medium transition"
              >
                फ़रमाइश करें
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const effectiveDuration = duration > 0 ? duration : currentSong.duration || 0;
  const progressPercent =
    effectiveDuration > 0
      ? Math.min(100, Math.max(0, (currentTime / effectiveDuration) * 100))
      : 0;

  return (
    <>
      {/* Off-screen (non-display:none) YouTube IFrame API Mount */}
      <div
        aria-hidden="true"
        className="fixed -left-[9999px] top-0 w-px h-px opacity-0 pointer-events-none overflow-hidden"
      >
        <div ref={ytContainerRef} />
      </div>

      {/* Direct Audio Element (when sourceType === "audio") */}
      {currentSong.sourceType === "audio" && (
        <audio
          ref={audioRef}
          src={currentSong.sourceUrl}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setDuration(d);
          }}
          onTimeUpdate={(e) => {
            if (!isSeeking) setCurrentTime(e.currentTarget.currentTime);
          }}
          onEnded={() => {
            if (isRepeat && audioRef.current) {
              audioRef.current.currentTime = 0;
              audioRef.current.play().catch(() => {});
            } else {
              onNext();
            }
          }}
        />
      )}

      {/* Main Vintage Radio Player Dock */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-full max-w-2xl px-4 select-none">
        <div className="tapri-wood-panel rounded-2xl border-2 border-amber-800/80 shadow-2xl backdrop-blur-xl overflow-hidden transition-all">
          {/* Expanded Vintage Radio Tuning Dial & Spotify Embed */}
          {isExpanded && (
            <div className="p-4 border-b border-amber-900/60 bg-gradient-to-b from-[#24130A] to-[#1A0D07]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-amber-400 animate-radio-glow" />
                  <span className="text-xs font-mono font-bold tracking-widest text-amber-300">
                    PHILIPS • VALVE RADIO MW / SW
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={currentSong.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-amber-300 hover:text-amber-200 inline-flex items-center gap-1"
                  >
                    <span>Source</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    onClick={() => setIsExpanded(false)}
                    className="text-chai-400 hover:text-white p-1 rounded hover:bg-chai-900"
                    aria-label="Collapse radio panel"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Spotify Official Compact Embed when active track is Spotify */}
              {currentSong.sourceType === "spotify" && (
                <div className="mb-3 rounded-xl overflow-hidden border border-amber-800/60">
                  <iframe
                    src={`https://open.spotify.com/embed/track/${currentSong.sourceId}?utm_source=generator&theme=0`}
                    width="100%"
                    height="80"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    title={currentSong.title}
                  />
                </div>
              )}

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
                <div
                  className={`absolute top-0 bottom-0 w-1 bg-rose-500 shadow-[0_0_8px_#F43F5E] transition-all duration-1000 ${
                    isPlaying ? "left-1/2" : "left-1/3"
                  }`}
                />
              </div>

              {/* Multi-Channel Volume Sliders */}
              <div className="grid grid-cols-2 gap-4 mt-4 pt-3 border-t border-amber-900/40 text-xs">
                <div className="space-y-1">
                  <div className="flex justify-between text-chai-300 text-[11px]">
                    <span className="flex items-center gap-1.5">
                      <Music className="w-3.5 h-3.5 text-amber-400" />
                      <span>गाना (Music)</span>
                    </span>
                    <span className="font-mono text-amber-300">{isMuted ? 0 : musicVolume}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={isMuted ? 0 : musicVolume}
                    onChange={(e) => {
                      setIsMuted(false);
                      setMusicVolume(Number(e.target.value));
                    }}
                    className="w-full accent-amber-500 cursor-pointer h-1.5 bg-chai-950 rounded"
                    aria-label="Music volume"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-chai-300 text-[11px]">
                    <span className="flex items-center gap-1.5">
                      <CloudRain className="w-3.5 h-3.5 text-blue-400" />
                      <span>माहौल (Ambience)</span>
                    </span>
                    <span className="font-mono text-blue-300">{isMuted ? 0 : ambientVolume}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={isMuted ? 0 : ambientVolume}
                    onChange={(e) => {
                      setIsMuted(false);
                      setAmbientVolume(Number(e.target.value));
                    }}
                    className="w-full accent-blue-500 cursor-pointer h-1.5 bg-chai-950 rounded"
                    aria-label="Ambient volume"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Compact Radio Bottom Dock + Interactive Playline */}
          <div className="p-3 sm:px-4 sm:pt-3.5 sm:pb-3 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              {/* Song Info & Artwork */}
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-chai-950 border border-amber-700/50 overflow-hidden relative shrink-0 cursor-pointer shadow-md group"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={currentSong.artworkUrl || currentSong.thumbnailUrl || "/scenes/main-tapri.jpg"}
                    alt={currentSong.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                  <div className="absolute inset-0 bg-black/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <Radio className="w-4 h-4 text-amber-300" />
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-xs sm:text-sm text-white truncate">
                      {currentSong.title}
                    </h3>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-950/80 text-amber-300 border border-amber-700/50 hidden sm:inline">
                      {currentSong.era || currentSong.sourceType}
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-chai-300 truncate mt-0.5">
                    {currentSong.artist}
                  </p>
                </div>
              </div>

              {/* Playback Controls */}
              <div className="flex items-center gap-1 sm:gap-1.5">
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

                <button
                  onClick={() => {
                    if (currentSong.sourceType === "spotify") {
                      setIsExpanded(true);
                    }
                    onTogglePlay();
                  }}
                  title="Play / Pause (Space)"
                  aria-label={isPlaying ? "Pause song" : "Play song"}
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

              {/* Mute & Radio Settings */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  title="Mute / Unmute"
                  className="p-2 text-chai-300 hover:text-amber-300 rounded-xl transition hidden sm:inline-flex"
                  aria-label={isMuted ? "Unmute" : "Mute"}
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  title="Tuning & Volumes"
                  className="p-2 text-amber-400/90 hover:text-amber-300 bg-amber-950/50 border border-amber-800/40 rounded-xl transition flex items-center gap-1.5 text-xs"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span className="hidden md:inline text-[11px] font-medium">Radio</span>
                </button>
              </div>
            </div>

            {/* Interactive Playline (Progress Bar & Timestamps) */}
            {currentSong.sourceType !== "spotify" && (
              <div className="flex items-center gap-2.5 text-[10px] font-mono text-chai-300">
                <span className="w-9 text-right text-amber-300/90 shrink-0">
                  {formatTime(currentTime)}
                </span>
                <div className="relative flex-1 flex items-center group">
                  <div className="w-full h-1.5 bg-chai-950 rounded-full overflow-hidden border border-amber-900/50">
                    <div
                      className="h-full bg-gradient-to-r from-amber-600 to-amber-400 transition-all duration-150"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={effectiveDuration > 0 ? effectiveDuration : 100}
                    step={1}
                    value={Math.min(currentTime, effectiveDuration || 100)}
                    disabled={effectiveDuration <= 0}
                    onChange={(e) => handleSeekChange(Number(e.target.value))}
                    onMouseUp={(e) => handleSeekCommit(Number((e.target as HTMLInputElement).value))}
                    onTouchEnd={(e) => handleSeekCommit(Number((e.target as HTMLInputElement).value))}
                    aria-label="Song progress playline"
                    className="absolute inset-0 w-full opacity-0 cursor-pointer disabled:cursor-default"
                  />
                </div>
                <span className="w-9 text-chai-400 shrink-0">
                  {effectiveDuration > 0 ? formatTime(effectiveDuration) : "--:--"}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
