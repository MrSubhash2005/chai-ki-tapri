"use client";

import React, { useState, useEffect } from "react";
import {
  Music,
  Users,
  Lightbulb,
  MessageSquare,
  Sparkles,
  Coffee,
  CheckCircle2,
  Lock,
  Mail,
  Loader2,
  AlertCircle,
  Database,
  Layers,
} from "lucide-react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { SongTable } from "@/components/admin/SongTable";
import { AddSongModal } from "@/components/admin/AddSongModal";
import { SongEditorModal } from "@/components/admin/SongEditorModal";

export default function AdminPage() {
  const [sessionUser, setSessionUser] = useState<any>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Login form state
  const [loginEmail, setLoginEmail] = useState("admin@chaikitapri.in");
  const [loginPassword, setLoginPassword] = useState("Tapri@2026");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Admin Data State
  const [activeTab, setActiveTab] = useState("dashboard");
  const [songs, setSongs] = useState<any[]>([]);
  const [moods, setMoods] = useState<any[]>([]);
  const [scenes, setScenes] = useState<any[]>([]);
  const [feedback, setFeedback] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingSong, setEditingSong] = useState<any | null>(null);

  // Check auth session
  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      setCheckingAuth(true);
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated) {
          setSessionUser(data.user);
          loadAdminData();
        }
      }
    } catch (e) {
      // Not logged in
    } finally {
      setCheckingAuth(false);
    }
  };

  const loadAdminData = async () => {
    try {
      setLoadingData(true);
      const [resSongs, resMoods, resScenes, resStats, resFeedback, resSuggestions] =
        await Promise.all([
          fetch("/api/songs?status=all"),
          fetch("/api/moods"),
          fetch("/api/scenes"),
          fetch("/api/admin/stats"),
          fetch("/api/feedback"),
          fetch("/api/suggestions"),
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
      if (resStats.ok) {
        const data = await resStats.json();
        setStats(data.stats);
      }
      if (resFeedback.ok) {
        const data = await resFeedback.json();
        setFeedback(data.feedback || []);
      }
      if (resSuggestions.ok) {
        const data = await resSuggestions.json();
        setSuggestions(data.suggestions || []);
      }
    } catch (e) {
      console.error("Failed to load admin data:", e);
    } finally {
      setLoadingData(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoginLoading(true);
      setLoginError(null);

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Login failed");
      }

      setSessionUser(data.user);
      loadAdminData();
    } catch (err: any) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setSessionUser(null);
    } catch (e) {
      console.error("Logout error", e);
    }
  };

  const handleSongAdded = (newSong: any) => {
    setSongs((prev) => [newSong, ...prev]);
    loadAdminData();
  };

  const handleSongUpdated = (updatedSong: any) => {
    setSongs((prev) =>
      prev.map((s) => (s._id === updatedSong._id ? updatedSong : s))
    );
  };

  const handleDeleteSong = async (id: string) => {
    if (!confirm("क्या आप वाकई इस गाने को हटाना चाहते हैं? (Delete this song?)")) return;

    try {
      const res = await fetch(`/api/songs/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSongs((prev) => prev.filter((s) => s._id !== id));
      }
    } catch (e) {
      console.error("Failed to delete song:", e);
    }
  };

  const handleToggleStatus = async (song: any) => {
    const nextStatus = song.status === "active" ? "draft" : "active";
    try {
      const res = await fetch(`/api/songs/${song._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setSongs((prev) =>
          prev.map((s) => (s._id === song._id ? { ...s, status: nextStatus } : s))
        );
      }
    } catch (e) {
      console.error("Failed to toggle status:", e);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-chai-950 flex flex-col items-center justify-center text-amber-300">
        <Coffee className="w-8 h-8 animate-bounce mb-3 text-amber-400" />
        <p className="text-xs tracking-wider">टपरी का दरवाज़ा खुल रहा है...</p>
      </div>
    );
  }

  // If not logged in, render Admin Login Form
  if (!sessionUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-chai-950 via-[#190E08] to-chai-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-chai-900/90 border border-chai-800 rounded-2xl p-8 shadow-2xl backdrop-blur-md">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center text-white shadow-bulb mb-3">
              <Coffee className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-bold text-amber-200">CHAI KI TAPRI</h1>
            <p className="text-xs text-chai-300 font-devanagari mt-1">
              एडमिन कंट्रोल रूम | एक चाय. एक गाना. और सुकून.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && (
              <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 rounded-lg text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-chai-200 mb-1">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-chai-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full bg-chai-950 border border-chai-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-chai-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-chai-200 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-chai-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full bg-chai-950 border border-chai-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-chai-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 disabled:opacity-50 text-white py-2.5 rounded-lg text-xs font-semibold shadow-lg transition"
            >
              {loginLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>प्रवेश हो रहा है...</span>
                </>
              ) : (
                <span>प्रवेश करें (Enter Tapri Admin)</span>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-chai-800/80 text-center">
            <p className="text-[11px] text-chai-400">
              Demo Credentials: <span className="text-amber-300">admin@chaikitapri.in</span> /{" "}
              <span className="text-amber-300">Tapri@2026</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Admin Dashboard View
  return (
    <div className="min-h-screen bg-chai-950 text-chai-100 flex">
      {/* Sidebar */}
      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === "add-song") {
            setIsAddModalOpen(true);
          } else {
            setActiveTab(tab);
          }
        }}
        onLogout={handleLogout}
        adminUser={sessionUser}
      />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto min-h-screen p-8">
        {/* Top welcome banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <span>टपरी एडमिन पैनल</span>
              <span className="text-xs bg-amber-600/30 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-normal">
                v1.0 Ready
              </span>
            </h1>
            <p className="text-xs text-chai-400 mt-1">
              Manage songs, analyze music with AI, review suggestions, and curate ambient moods.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-md transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>Add Song (AI)</span>
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-chai-900/60 border border-chai-800 p-4 rounded-xl">
            <div className="flex items-center justify-between text-chai-400 mb-2">
              <span className="text-xs">Total Songs</span>
              <Music className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-bold text-white">{stats?.totalSongs || songs.length}</p>
            <p className="text-[10px] text-emerald-400 mt-1">
              ● {stats?.activeSongs || songs.filter((s) => s.status === "active").length} Active on site
            </p>
          </div>

          <div className="bg-chai-900/60 border border-chai-800 p-4 rounded-xl">
            <div className="flex items-center justify-between text-chai-400 mb-2">
              <span className="text-xs">Active Moods</span>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-bold text-white">{moods.length}</p>
            <p className="text-[10px] text-chai-300 mt-1">ALL, Romantic, 2 AM, Baarish...</p>
          </div>

          <div className="bg-chai-900/60 border border-chai-800 p-4 rounded-xl">
            <div className="flex items-center justify-between text-chai-400 mb-2">
              <span className="text-xs">Visitor Suggestions</span>
              <Lightbulb className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-bold text-white">{suggestions.length}</p>
            <p className="text-[10px] text-amber-300 mt-1">Pending review</p>
          </div>

          <div className="bg-chai-900/60 border border-chai-800 p-4 rounded-xl">
            <div className="flex items-center justify-between text-chai-400 mb-2">
              <span className="text-xs">System / DB</span>
              <Database className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-base font-bold text-emerald-400 mt-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>{stats?.isDbConnected ? "MongoDB Atlas" : "In-Memory Store"}</span>
            </p>
            <p className="text-[10px] text-chai-400 mt-1">Auto fallback enabled</p>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === "dashboard" || activeTab === "songs" ? (
          <div>
            <h2 className="text-sm font-semibold text-amber-200 mb-4 flex items-center gap-2">
              <Music className="w-4 h-4 text-amber-400" />
              <span>Songs Catalogue</span>
            </h2>
            <SongTable
              songs={songs}
              moods={moods}
              scenes={scenes}
              onEdit={(song) => setEditingSong(song)}
              onDelete={handleDeleteSong}
              onToggleStatus={handleToggleStatus}
              onAddNew={() => setIsAddModalOpen(true)}
            />
          </div>
        ) : activeTab === "suggestions" ? (
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-amber-200 mb-4">Visitor Song Suggestions</h2>
            {suggestions.length === 0 ? (
              <p className="text-xs text-chai-400">No song suggestions submitted yet.</p>
            ) : (
              <div className="grid gap-3">
                {suggestions.map((s) => (
                  <div key={s._id} className="p-4 bg-chai-900/60 border border-chai-800 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-white">{s.songName || "Untitled suggestion"}</p>
                      <a href={s.url} target="_blank" rel="noreferrer" className="text-[11px] text-amber-400 underline">
                        {s.url}
                      </a>
                      {s.message && <p className="text-xs text-chai-300 mt-1">"{s.message}"</p>}
                    </div>
                    <button
                      onClick={() => {
                        setIsAddModalOpen(true);
                      }}
                      className="px-3 py-1.5 bg-amber-600 text-white rounded text-xs"
                    >
                      Analyze & Add
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : activeTab === "feedback" ? (
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-amber-200 mb-4">Chai Pe Charcha (Feedback)</h2>
            {feedback.length === 0 ? (
              <p className="text-xs text-chai-400">No feedback entries yet.</p>
            ) : (
              <div className="grid gap-3">
                {feedback.map((f) => (
                  <div key={f._id} className="p-4 bg-chai-900/60 border border-chai-800 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold text-amber-300">{f.name || "Tapri Yaar"}</p>
                      <span className="text-[10px] text-chai-400">Rating: {"⭐".repeat(f.rating || 5)}</span>
                    </div>
                    <p className="text-xs text-white">{f.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-chai-900/60 border border-chai-800 p-6 rounded-xl">
            <h2 className="text-sm font-semibold text-amber-200 mb-2 capitalize">{activeTab} Management</h2>
            <p className="text-xs text-chai-400">
              Active configuration for {activeTab}. Connected dynamically through MongoDB and Tapri repository.
            </p>
          </div>
        )}
      </main>

      {/* Add Song with AI Modal */}
      <AddSongModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSongAdded={handleSongAdded}
        moods={moods}
        scenes={scenes}
      />

      {/* Edit Song Modal */}
      <SongEditorModal
        song={editingSong}
        isOpen={!!editingSong}
        onClose={() => setEditingSong(null)}
        onSongUpdated={handleSongUpdated}
        moods={moods}
        scenes={scenes}
      />
    </div>
  );
}
