"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Coffee,
  Sparkles,
  HelpCircle,
  MessageSquare,
  Music,
  User,
  Settings as SettingsIcon,
  Volume2,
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
  // Opening cinematic state
  const [loadingApp, setLoadingApp] = useState(true);

  // Catalogue data state
  const [songs, setSongs] = useState<any[]>([]);
  const [moods, setMoods] = useState<any[]>([]);
  const [scenes, setScenes] = useState<any[]>([]);
  const [activeMood, setActiveMood] = useState("all");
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

  // Modals
  const [showSuggestModal, setShowSuggestModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showDevModal, setShowDevModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  // Fetch initial data
  useEffect(() => {
    async function loadInitialData() {
      try {
        const [resSongs, resMoods, resScenes, resShayari] = await Promise.all([
          fetch("/api/songs?status=active"),
          fetch("/api/moods"),
          fetch("/api/scenes"),
          fetch("/api/shayari?random=true"),
        ]);

        if (resSongs.ok) {
          const data = await resSongs.json();
          setSongs(data.songs || []);
        }
        if (resMoods.ok) {
          const data = await resMoods.json();
          setMoods(data.moods || []);
        }
        if (resScenes.ok) {
          const data = await resScenes.json();
          setScenes(data.scenes || []);
        }
        if (resShayari.ok) {
          const data = await resShayari.json();
          setCurrentShayari(data.shayari);
        }
      } catch (e) {
        console.error("Failed to load tapri data:", e);
      } finally {
        setTimeout(() => setLoadingApp(false), 900);
      }
    }

    loadInitialData();
  }, []);

  // Filter songs based on active mood
  const filteredSongs = songs.filter((s) => {
    if (activeMood === "all") return true;
    return s.moods?.includes(activeMood);
  });

  const currentSong = filteredSongs[currentSongIndex] || songs[0] || null;

  // Handle Mood selection
  const handleSelectMood = useCallback(
    async (moodSlug: string) => {
      setActiveMood(moodSlug);
      setCurrentSongIndex(0);

      // Auto-switch scene and rain based on mood
      if (moodSlug === "baarish") {
        setRainIntensity("medium");
        const baarishScene = scenes.find((s) => s.slug === "baarish-tapri");
        if (baarishScene) setCurrentScene(baarishScene);
      } else if (moodSlug === "2-am") {
        setRainIntensity("off");
        const nightScene = scenes.find((s) => s.slug === "night-2am");
        if (nightScene) setCurrentScene(nightScene);
      } else if (moodSlug === "desi-vibes") {
        setRainIntensity("off");
        const friendsScene = scenes.find((s) => s.slug === "desi-vibes" || s.slug === "tapri-friends");
        if (friendsScene) setCurrentScene(friendsScene);
      }

      // Fetch matching shayari for this mood
      try {
        const res = await fetch(`/api/shayari?mood=${moodSlug}&random=true`);
        if (res.ok) {
          const data = await res.json();
          if (data.shayari) setCurrentShayari(data.shayari);
        }
      } catch (e) {
        // Ignored
      }
    },
    [scenes]
  );

  // Surprise Me Handler
  const handleSurpriseMe = () => {
    if (songs.length === 0) return;
    const randomIndex = Math.floor(Math.random() * songs.length);
    const surpriseSong = songs[randomIndex];

    // Pick one of its moods
    const availableMoods = surpriseSong.moods?.filter((m: string) => m !== "all") || [];
    const chosenMood = availableMoods.length > 0 ? availableMoods[0] : "all";

    setActiveMood(chosenMood);
    const newFiltered = songs.filter((s) => chosenMood === "all" || s.moods?.includes(chosenMood));
    const newIdx = newFiltered.findIndex((s) => s._id === surpriseSong._id);
    setCurrentSongIndex(newIdx !== -1 ? newIdx : 0);

    // Switch scene if matched
    const matchedScene = scenes.find(
      (sc) => sc.slug === surpriseSong.sceneId || sc._id === surpriseSong.sceneId
    );
    if (matchedScene) {
      setCurrentScene(matchedScene);
      if (matchedScene.slug === "baarish-tapri") {
        setRainIntensity("medium");
      }
    }

    setIsPlaying(true);
    fetchNextShayari(chosenMood);
  };

  // Next / Previous song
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
    setCurrentSongIndex((prev) => (prev - 1 + filteredSongs.length) % filteredSongs.length);
  }, [filteredSongs.length]);

  const fetchNextShayari = async (mood: string = activeMood) => {
    try {
      const res = await fetch(`/api/shayari?mood=${mood}&random=true`);
      if (res.ok) {
        const data = await res.json();
        if (data.shayari) setCurrentShayari(data.shayari);
      }
    } catch (e) {
      // Ignored
    }
  };

  // Toggle Bulb: on -> dim -> off -> on
  const handleToggleBulb = () => {
    setBulbState((prev) => (prev === "on" ? "dim" : prev === "dim" ? "off" : "on"));
  };

  // Toggle Rain: off -> light -> heavy -> off
  const handleToggleRain = () => {
    setRainIntensity((prev) => (prev === "off" ? "light" : prev === "light" ? "heavy" : "off"));
  };

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Do not trigger if typing inside an input/textarea
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) {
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
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNextSong, handlePreviousSong]);

  // Loading Screen
  if (loadingApp) {
    return (
      <div className="min-h-screen bg-chai-950 flex flex-col items-center justify-center text-amber-200 select-none">
        <div className="relative mb-4">
          <Coffee className="w-12 h-12 text-amber-400 animate-bounce" />
          <div className="steam-particle absolute -top-4 left-4 w-4 h-8 rounded-full bg-white/30 blur-[2px]" />
        </div>
        <h1 className="text-xl font-bold font-devanagari tracking-wider text-amber-300">
          चाय की टपरी (Chai Ki Tapri)
        </h1>
        <p className="text-xs text-chai-400 mt-1 italic">
          "एक चाय. एक गाना. और थोड़ा सा सुकून."
        </p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden text-white font-sans">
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
      <header className="fixed top-0 left-0 right-0 z-40 p-3 sm:p-5 flex items-center justify-between gap-3 pointer-events-none select-none">
        {/* Brand & Tagline */}
        <div className="pointer-events-auto flex items-center gap-3">
          <div className="tapri-glass px-3.5 py-1.5 rounded-full flex items-center gap-2.5 shadow-tapri border border-amber-500/30">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-white shadow-bulb">
              <Coffee className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-xs sm:text-sm font-bold text-amber-200 tracking-wide font-devanagari flex items-center gap-1.5">
                <span>चाय की टपरी</span>
                <span className="text-[10px] text-amber-400 font-sans font-normal opacity-90 hidden sm:inline">
                  • CHAI KI TAPRI
                </span>
              </h1>
              <p className="text-[9px] sm:text-[10px] text-chai-300 font-devanagari leading-none">
                एक चाय. एक गाना. और सुकून.
              </p>
            </div>
          </div>
        </div>

        {/* Live Date / Time Widget */}
        <div className="pointer-events-auto">
          <DateTimeDisplay />
        </div>

        {/* Action Controls & Navigation Icons */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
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
            className="tapri-glass p-2 rounded-full text-chai-300 hover:text-white border border-chai-700/50 hover:border-amber-400 transition"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>

          <a
            href="/admin"
            title="Admin Login"
            className="tapri-glass p-2 rounded-full text-chai-400 hover:text-amber-300 border border-chai-800 hover:border-amber-500 transition"
          >
            <SettingsIcon className="w-3.5 h-3.5" />
          </a>
        </div>
      </header>

      {/* Center Floating Atmosphere Container */}
      <div className="relative z-30 pt-20 sm:pt-24 px-4 flex flex-col items-center justify-between min-h-[calc(100vh-140px)] pointer-events-none">
        {/* Mood Selector Dock */}
        <div className="pointer-events-auto w-full mb-4">
          <MoodSelector
            moods={moods}
            activeMood={activeMood}
            onSelectMood={handleSelectMood}
            onSurpriseMe={handleSurpriseMe}
          />
        </div>

        {/* Center Nostalgic Shayari Card */}
        <div className="pointer-events-auto my-auto w-full px-2 max-w-xl">
          <AajKiShayari
            shayari={currentShayari}
            onNextShayari={() => fetchNextShayari()}
          />
        </div>

        {/* Empty space for bottom floating radio */}
        <div className="h-28" />
      </div>

      {/* Floating Vintage Tapri Radio Player */}
      <VintageRadioDock
        currentSong={currentSong}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying(!isPlaying)}
        onNext={handleNextSong}
        onPrevious={handlePreviousSong}
        isShuffle={isShuffle}
        onToggleShuffle={() => setIsShuffle(!isShuffle)}
        isRepeat={isRepeat}
        onToggleRepeat={() => setIsRepeat(!isRepeat)}
        rainIntensity={rainIntensity}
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
      />

      <KeyboardHelpModal
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
      />
    </div>
  );
}
