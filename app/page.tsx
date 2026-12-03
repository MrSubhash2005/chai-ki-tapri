"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Coffee,
  HelpCircle,
  MessageSquare,
  Music,
  User,
  Settings as SettingsIcon,
  ListMusic,
  Palette,
} from "lucide-react";
import { SceneEngine } from "@/components/scene/SceneEngine";
import { DateTimeDisplay } from "@/components/scene/DateTimeDisplay";
import { MoodSelector } from "@/components/mood/MoodSelector";
import { AajKiShayari } from "@/components/shayari/AajKiShayari";
import { VintageRadioDock } from "@/components/music/VintageRadioDock";
import { SuggestSongModal } from "@/components/modals/SuggestSongModal";
import { FeedbackModal } from "@/components/modals/FeedbackModal";
import { DeveloperModal } from "@/components/modals/DeveloperModal";
import { KeyboardHelpModal } from "@/components/modals/KeyboardHelpModal";

export default function HomePage() {
  const [loadingApp, setLoadingApp] = useState(true);

  // Dynamic site branding & settings from MongoDB
  const [siteSettings, setSiteSettings] = useState<any>(null);

  // Catalogue data state
  const [songs, setSongs] = useState<any[]>([]);
  const [dbError, setDbError] = useState<string | null>(null);
  const [moods, setMoods] = useState<any[]>([]);
  const [scenes, setScenes] = useState<any[]>([]);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [activeMood, setActiveMood] = useState("all");
  const [activePlaylistId, setActivePlaylistId] = useState<string | null>(null);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);

  // Environment & Scene State
  const [currentScene, setCurrentScene] = useState<any>({
    slug: "main-tapri",
    name: "Main Tapri",
    backgroundImage: "/scenes/main-tapri.jpg",
  });
  const [bulbState, setBulbState] = useState<"on" | "dim" | "off">("on");
  const [rainIntensity, setRainIntensity] = useState<"off" | "light" | "medium" | "heavy">("off");

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);

  // Shayari state
  const [currentShayari, setCurrentShayari] = useState<any>(null);

  // Modals / Popovers
  const [showSuggestModal, setShowSuggestModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showDevModal, setShowDevModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showSceneMenu, setShowSceneMenu] = useState(false);

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [resSettings, resSongs, resMoods, resScenes, resPlaylists, resShayari] =
          await Promise.all([
            fetch("/api/settings/public", { cache: "no-store" }),
            fetch("/api/songs?status=active", { cache: "no-store" }),
            fetch("/api/moods", { cache: "no-store" }),
            fetch("/api/scenes", { cache: "no-store" }),
            fetch("/api/playlists", { cache: "no-store" }),
            fetch("/api/shayari?random=true", { cache: "no-store" }),
          ]);

        let loadedSettings: any = null;
        if (resSettings.ok) {
          const data = await resSettings.json();
          loadedSettings = data.settings;
          setSiteSettings(loadedSettings);
        }

        if (resSongs.ok) {
          const data = await resSongs.json();
          setSongs(data.songs || []);
          setDbError(null);
        } else {
          setDbError("टपरी का कनेक्शन थोड़ी देर के लिए गया है ☕");
        }
        if (resMoods.ok) {
          const data = await resMoods.json();
          setMoods(data.moods || []);
        }
        if (resScenes.ok) {
          const data = await resScenes.json();
          const sceneList = data.scenes || [];
          setScenes(sceneList);
          const defSceneSlug = loadedSettings?.general?.defaultScene || "main-tapri";
          const defScene =
            sceneList.find((sc: any) => sc.slug === defSceneSlug) || sceneList[0];
          if (defScene) {
            setCurrentScene(defScene);
            if (defScene.rain?.enabled) {
              setRainIntensity(defScene.rain.defaultIntensity || "medium");
            }
          } else if (loadedSettings?.branding?.backgroundArtworkUrl) {
            setCurrentScene({
              slug: "main-tapri",
              name: "Main Tapri",
              backgroundImage: loadedSettings.branding.backgroundArtworkUrl,
            });
          }
        }
        if (resPlaylists.ok) {
          const data = await resPlaylists.json();
          setPlaylists(data.playlists || []);
        }
        if (resShayari.ok) {
          const data = await resShayari.json();
          setCurrentShayari(data.shayari);
        }

        if (loadedSettings?.general?.defaultMood) {
          setActiveMood(loadedSettings.general.defaultMood);
        }
      } catch (e) {
        console.error("Failed to load tapri data:", e);
        setDbError("टपरी का कनेक्शन थोड़ी देर के लिए गया है ☕");
      } finally {
        setTimeout(() => setLoadingApp(false), 750);
      }
    }

    loadInitialData();
  }, []);

  // Filter songs based on active mood or selected playlist
  const filteredSongs = songs.filter((s) => {
    if (activePlaylistId) {
      const pl = playlists.find((p) => p._id === activePlaylistId);
      if (pl && Array.isArray(pl.songIds) && pl.songIds.length > 0) {
        return pl.songIds.includes(s._id) || s.playlistIds?.includes(activePlaylistId);
      }
      return s.playlistIds?.includes(activePlaylistId);
    }
    if (activeMood === "all") return true;
    return s.moods?.includes(activeMood);
  });

  const currentSong = filteredSongs[currentSongIndex] || null;

  const fetchNextShayari = async (mood: string = activeMood) => {
    try {
      const res = await fetch(`/api/shayari?mood=${mood}&random=true`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.shayari) setCurrentShayari(data.shayari);
      }
    } catch {
      // Ignored
    }
  };

  const handleSelectMood = useCallback(
    async (moodSlug: string) => {
      setActivePlaylistId(null);
      setActiveMood(moodSlug);
      setCurrentSongIndex(0);

      // Match configured scene for mood
      const matchedScene = scenes.find((s) => s.defaultMood === moodSlug);
      if (matchedScene) {
        setCurrentScene(matchedScene);
        setRainIntensity(
          matchedScene.rain?.enabled
            ? matchedScene.rain.defaultIntensity || "medium"
            : "off"
        );
      } else if (moodSlug === "baarish") {
        setRainIntensity("medium");
        const baarishScene = scenes.find((s) => s.slug === "baarish-tapri");
        if (baarishScene) setCurrentScene(baarishScene);
      } else if (moodSlug === "2-am") {
        setRainIntensity("off");
        const nightScene = scenes.find((s) => s.slug === "night-2am");
        if (nightScene) setCurrentScene(nightScene);
      }

      fetchNextShayari(moodSlug);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scenes]
  );

  const handleSelectScene = (sc: any) => {
    setCurrentScene(sc);
    setRainIntensity(
      sc.rain?.enabled ? sc.rain.defaultIntensity || "medium" : "off"
    );
    setShowSceneMenu(false);
  };

  const handleSurpriseMe = () => {
    if (songs.length === 0) return;
    setActivePlaylistId(null);
    const randomIndex = Math.floor(Math.random() * songs.length);
    const surpriseSong = songs[randomIndex];

    const availableMoods = surpriseSong.moods?.filter((m: string) => m !== "all") || [];
    const chosenMood = availableMoods.length > 0 ? availableMoods[0] : "all";

    setActiveMood(chosenMood);
    const newFiltered = songs.filter(
      (s) => chosenMood === "all" || s.moods?.includes(chosenMood)
    );
    const newIdx = newFiltered.findIndex((s) => s._id === surpriseSong._id);
    setCurrentSongIndex(newIdx !== -1 ? newIdx : 0);

    const matchedScene = scenes.find(
      (sc) => sc.slug === surpriseSong.sceneId || sc._id === surpriseSong.sceneId
    );
    if (matchedScene) {
      setCurrentScene(matchedScene);
      setRainIntensity(
        matchedScene.rain?.enabled
          ? matchedScene.rain.defaultIntensity || "medium"
          : "off"
      );
    }

    setIsPlaying(true);
    fetchNextShayari(chosenMood);
  };

  const handleNextSong = useCallback(() => {
    if (filteredSongs.length === 0) return;
    if (isShuffle) {
      const rand = Math.floor(Math.random() * filteredSongs.length);
      setCurrentSongIndex(rand);
    } else {
      setCurrentSongIndex((prev) => (prev + 1) % filteredSongs.length);
    }
  }, [filteredSongs.length, isShuffle]);

  const handlePreviousSong = useCallback(() => {
    if (filteredSongs.length === 0) return;
    setCurrentSongIndex(
      (prev) => (prev - 1 + filteredSongs.length) % filteredSongs.length
    );
  }, [filteredSongs.length]);

  const handleToggleBulb = () => {
    setBulbState((prev) => (prev === "on" ? "dim" : prev === "dim" ? "off" : "on"));
  };

  const handleToggleRain = () => {
    setRainIntensity((prev) =>
      prev === "off" ? "light" : prev === "light" ? "heavy" : "off"
    );
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      switch (e.code) {
        case "Space":
          e.preventDefault();
          setIsPlaying((prev) => !prev);
          break;
        case "ArrowRight":
          e.preventDefault();
          handleNextSong();
          break;
        case "ArrowLeft":
          e.preventDefault();
          handlePreviousSong();
          break;
        case "KeyR":
          handleToggleRain();
          break;
        case "KeyL":
          handleToggleBulb();
          break;
        case "KeyS":
          fetchNextShayari();
          break;
        case "Escape":
          setShowSuggestModal(false);
          setShowFeedbackModal(false);
          setShowDevModal(false);
          setShowHelpModal(false);
          setShowSceneMenu(false);
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleNextSong, handlePreviousSong]);

  const siteName = siteSettings?.siteName || "CHAI KI TAPRI";
  const tagline =
    siteSettings?.tagline || "Ek chai. Ek gaana. Aur thoda sa sukoon.";
  const desktopLogo = siteSettings?.branding?.logoUrl || "/branding/tapri-logo.png";
  const mobileLogo =
    siteSettings?.branding?.mobileLogoUrl || desktopLogo;
  const primaryColor = siteSettings?.branding?.primaryColor || "#F59E0B";
  const footerText =
    siteSettings?.branding?.footerText ||
    `${siteName} • ${tagline}`;

  if (loadingApp) {
    return (
      <div className="min-h-screen bg-chai-950 flex flex-col items-center justify-center text-amber-200 select-none px-4 text-center">
        <div className="relative mb-4 w-24 h-24 rounded-2xl bg-chai-900/70 border border-amber-500/30 p-2 flex items-center justify-center shadow-bulb">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={desktopLogo}
            alt={siteName}
            className="w-full h-full object-contain animate-pulse"
          />
          <div className="steam-particle absolute -top-4 left-8 w-4 h-8 rounded-full bg-white/30 blur-[2px]" />
        </div>
        <h1 className="text-xl font-bold tracking-wider text-amber-300">
          {siteName}
        </h1>
        <p className="text-xs text-chai-300 mt-1 italic font-devanagari">
          &ldquo;{tagline}&rdquo;
        </p>
      </div>
    );
  }

  // Maintenance Mode View
  if (siteSettings?.general?.maintenanceMode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-chai-950 via-[#1C0F08] to-chai-900 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-28 h-28 rounded-2xl bg-chai-900 border border-amber-500/30 p-3 shadow-bulb mb-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={desktopLogo}
            alt={siteName}
            className="w-full h-full object-contain"
          />
        </div>
        <h1 className="text-2xl font-bold text-amber-200">{siteName}</h1>
        <p className="text-sm text-amber-300/90 font-devanagari mt-3 max-w-md">
          {siteSettings.general.maintenanceMessage ||
            "टपरी पर अभी चाय उबल रही है, थोड़ी देर में मिलते हैं ☕"}
        </p>
        <a
          href="/admin"
          className="mt-8 text-xs text-chai-400 hover:text-amber-300 underline"
        >
          Admin Access
        </a>
      </div>
    );
  }

  return (
    <div
      className="relative min-h-screen overflow-hidden text-white font-sans"
      style={{
        ["--tapri-primary" as any]: primaryColor,
      }}
    >
      {/* Dynamic Visual Scene Canvas & Interactive Objects */}
      <SceneEngine
        currentScene={currentScene}
        bulbState={bulbState}
        onToggleBulb={handleToggleBulb}
        rainIntensity={rainIntensity}
        onToggleRain={handleToggleRain}
        onToggleRadio={() => setIsPlaying(!isPlaying)}
      />

      {/* Floating Top Navigation Header */}
      <header className="fixed top-0 left-0 right-0 z-40 p-3 sm:p-4 flex items-center justify-between gap-2 pointer-events-none select-none">
        {/* Brand Logo & Dynamic Title/Tagline */}
        <div className="pointer-events-auto flex items-center gap-2.5 max-w-[60%] sm:max-w-none">
          <div className="tapri-glass px-3 py-1.5 rounded-2xl flex items-center gap-2.5 shadow-tapri border border-amber-500/30">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-chai-950/90 border border-amber-500/30 p-0.5 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(245,158,11,0.3)] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={desktopLogo}
                alt={siteName}
                className="hidden sm:block w-full h-full object-contain"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mobileLogo}
                alt={siteName}
                className="sm:hidden w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <h1
                className="text-xs sm:text-sm font-bold tracking-wide truncate"
                style={{ color: primaryColor }}
              >
                {siteName}
              </h1>
              <p className="text-[9px] sm:text-[10px] text-chai-200 font-devanagari leading-tight truncate">
                {tagline}
              </p>
            </div>
          </div>
        </div>

        {/* Live Date / Time Widget */}
        <div className="pointer-events-auto hidden md:block">
          <DateTimeDisplay />
        </div>

        {/* Action Controls & Navigation Icons */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          {/* Scene Switcher */}
          <div className="relative">
            <button
              onClick={() => setShowSceneMenu(!showSceneMenu)}
              title="Switch Tapri Scene"
              className="tapri-glass p-2 sm:px-3 sm:py-1.5 rounded-full text-xs text-amber-300 hover:text-white border border-amber-500/30 hover:border-amber-400 flex items-center gap-1.5 transition"
            >
              <Palette className="w-3.5 h-3.5" />
              <span className="hidden lg:inline truncate max-w-[100px]">
                {currentScene.name}
              </span>
            </button>
            {showSceneMenu && (
              <div className="absolute right-0 mt-2 w-56 tapri-glass rounded-xl border border-amber-500/30 p-2 shadow-2xl z-50 space-y-1">
                <p className="px-2 py-1 text-[10px] uppercase tracking-wider text-amber-300 font-semibold">
                  Tapri Atmosphere
                </p>
                {scenes.map((sc) => (
                  <button
                    key={sc.slug}
                    onClick={() => handleSelectScene(sc)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between transition ${
                      currentScene.slug === sc.slug
                        ? "bg-amber-600/30 text-amber-200 font-semibold"
                        : "text-chai-200 hover:bg-chai-800/60"
                    }`}
                  >
                    <span>{sc.name}</span>
                    <span className="text-[10px] font-devanagari text-amber-400">
                      {sc.displayNameHindi}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setShowSuggestModal(true)}
            title="फ़रमाइश (Suggest a Song)"
            className="tapri-glass p-2 sm:px-3 sm:py-1.5 rounded-full text-xs text-amber-300 hover:text-white border border-amber-500/30 hover:border-amber-400 flex items-center gap-1.5 transition shadow-sm"
          >
            <Music className="w-3.5 h-3.5" />
            <span className="hidden md:inline font-devanagari">फ़रमाइश</span>
          </button>

          <button
            onClick={() => setShowFeedbackModal(true)}
            title="चर्चा (Feedback)"
            className="tapri-glass p-2 sm:px-3 sm:py-1.5 rounded-full text-xs text-amber-300 hover:text-white border border-amber-500/30 hover:border-amber-400 flex items-center gap-1.5 transition shadow-sm"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="hidden md:inline font-devanagari">चर्चा</span>
          </button>

          <button
            onClick={() => setShowDevModal(true)}
            title="Meet the Developer"
            className="tapri-glass p-2 rounded-full text-amber-300 hover:text-white border border-amber-500/30 hover:border-amber-400 transition"
          >
            <User className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setShowHelpModal(true)}
            title="Keyboard Shortcuts"
            className="tapri-glass p-2 rounded-full text-chai-300 hover:text-white border border-chai-700/50 hover:border-amber-400 transition hidden sm:inline-flex"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>

          <a
            href="/admin"
            title="Admin Login"
            className="tapri-glass p-2 rounded-full text-chai-300 hover:text-amber-300 border border-chai-800 hover:border-amber-500 transition"
          >
            <SettingsIcon className="w-3.5 h-3.5" />
          </a>
        </div>
      </header>

      {/* Center Floating Atmosphere Container */}
      <div className="relative z-30 pt-20 sm:pt-24 px-4 flex flex-col items-center justify-between min-h-[calc(100vh-140px)] pointer-events-none">
        {/* Mood Selector Dock */}
        <div className="pointer-events-auto w-full space-y-2 mb-3">
          <MoodSelector
            moods={moods}
            activeMood={activePlaylistId ? "" : activeMood}
            onSelectMood={handleSelectMood}
            onSurpriseMe={handleSurpriseMe}
          />

          {/* Featured Playlists Quick Strip */}
          {siteSettings?.general?.showFeaturedPlaylist !== false &&
            playlists.length > 0 && (
              <div className="w-full max-w-4xl mx-auto px-4 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                <span className="text-[10px] uppercase tracking-wider text-amber-300/80 flex items-center gap-1 shrink-0">
                  <ListMusic className="w-3 h-3" />
                  <span>{siteSettings?.general?.featuredTitle || "Playlists"}:</span>
                </span>
                {playlists.map((pl) => {
                  const selected = activePlaylistId === pl._id;
                  return (
                    <button
                      key={pl._id}
                      onClick={() => {
                        setActivePlaylistId(selected ? null : pl._id);
                        setCurrentSongIndex(0);
                      }}
                      className={`px-2.5 py-1 rounded-full text-[11px] transition shrink-0 ${
                        selected
                          ? "bg-emerald-600 text-white font-semibold"
                          : "tapri-glass-subtle text-chai-200 hover:text-white"
                      }`}
                    >
                      {pl.name}
                    </button>
                  );
                })}
              </div>
            )}
        </div>

        {/* Center Nostalgic Shayari Card & Empty Library State */}
        <div className="pointer-events-auto my-auto w-full px-2 max-w-xl space-y-4">
          <AajKiShayari
            shayari={currentShayari}
            onNextShayari={() => fetchNextShayari()}
          />

          {dbError && (
            <div className="tapri-glass rounded-2xl p-4 border border-rose-500/30 text-center space-y-1">
              <p className="text-sm font-devanagari text-amber-200 font-semibold">
                {dbError}
              </p>
              <p className="text-xs text-chai-300">
                Database connection is temporarily unavailable. Please try refreshing shortly.
              </p>
            </div>
          )}

          {!dbError && songs.length === 0 && (
            <div className="tapri-glass rounded-2xl p-5 border border-amber-500/30 text-center space-y-3 shadow-tapri">
              <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center mx-auto text-amber-300">
                <Coffee className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold font-devanagari text-amber-200">
                  चाय गरम है, बस पहले गाने का इंतज़ार है ☕
                </h2>
                <p className="text-xs text-chai-300 mt-1">
                  The tapri music shelf is currently empty. Enjoy the rain, bulb lighting, and Shayari—or add songs via Admin!
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  onClick={() => setShowSuggestModal(true)}
                  className="px-4 py-1.5 rounded-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold transition"
                >
                  फ़रमाइश करें (Suggest a Song)
                </button>
                <a
                  href="/admin"
                  className="px-4 py-1.5 rounded-full bg-chai-950 border border-amber-500/40 hover:border-amber-400 text-amber-200 text-xs font-medium transition"
                >
                  Open Admin Panel
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Subtle Branding Footer & Socials */}
        <div className="pointer-events-auto pb-28 sm:pb-24 text-center">
          <p className="text-[10px] text-chai-300/80 tapri-glass-subtle px-3 py-1 rounded-full inline-flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={siteSettings?.branding?.footerLogoUrl || desktopLogo}
              alt={siteName}
              className="w-4 h-4 object-contain"
            />
            <span>{footerText}</span>
          </p>
        </div>
      </div>

      {/* Floating Vintage Tapri Radio Player */}
      <VintageRadioDock
        currentSong={currentSong}
        totalSongsCount={songs.length}
        activeMood={activeMood}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying(!isPlaying)}
        onSetPlaying={(playing) => setIsPlaying(playing)}
        onNext={handleNextSong}
        onPrevious={handlePreviousSong}
        isShuffle={isShuffle}
        onToggleShuffle={() => setIsShuffle(!isShuffle)}
        isRepeat={isRepeat}
        onToggleRepeat={() => setIsRepeat(!isRepeat)}
        rainIntensity={rainIntensity}
        defaultMusicVolume={siteSettings?.audioDefaults?.musicVolume ?? 80}
        defaultAmbientVolume={siteSettings?.audioDefaults?.ambientVolume ?? 40}
        onSuggestSong={() => setShowSuggestModal(true)}
        onResetMood={() => {
          setActivePlaylistId(null);
          setActiveMood("all");
          setCurrentSongIndex(0);
        }}
      />

      {/* Interactive Modals */}
      <SuggestSongModal
        isOpen={showSuggestModal}
        onClose={() => setShowSuggestModal(false)}
        moods={moods}
      />

      <FeedbackModal
        isOpen={showFeedbackModal}
        onClose={() => setShowFeedbackModal(false)}
      />

      <DeveloperModal
        isOpen={showDevModal}
        onClose={() => setShowDevModal(false)}
        developer={siteSettings?.developer}
        footerText={footerText}
      />

      <KeyboardHelpModal
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
      />
    </div>
  );
}
