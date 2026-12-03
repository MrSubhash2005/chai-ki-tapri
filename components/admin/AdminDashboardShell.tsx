"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Menu,
  Sparkles,
  Check,
  X,
  Trash2,
  Loader2,
  Lightbulb,
  MessageSquare,
} from "lucide-react";
import { AdminSidebar } from "./AdminSidebar";
import { OverviewPanel } from "./OverviewPanel";
import { SongTable } from "./SongTable";
import { AddSongModal } from "./AddSongModal";
import { SongEditorModal } from "./SongEditorModal";
import { SongPreviewModal } from "./SongPreviewModal";
import { MoodsManager } from "./MoodsManager";
import { PlaylistsManager } from "./PlaylistsManager";
import { ScenesManager } from "./ScenesManager";
import { ShayariManager } from "./ShayariManager";
import { MediaManager } from "./MediaManager";
import { BrandingManager } from "./BrandingManager";
import { AdminProfilePanel } from "./AdminProfilePanel";
import { WebsiteSettingsPanel } from "./WebsiteSettingsPanel";
import { DatabaseHealthPanel } from "./DatabaseHealthPanel";
import { ActivityLogsPanel } from "./ActivityLogsPanel";

interface AdminDashboardShellProps {
  initialUser: any;
}

export function AdminDashboardShell({ initialUser }: AdminDashboardShellProps) {
  const router = useRouter();
  const [adminUser, setAdminUser] = useState(initialUser);
  const [activeTab, setActiveTab] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Data states
  const [loading, setLoading] = useState(true);
  const [songs, setSongs] = useState<any[]>([]);
  const [moods, setMoods] = useState<any[]>([]);
  const [scenes, setScenes] = useState<any[]>([]);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [shayariList, setShayariList] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [feedback, setFeedback] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingSong, setEditingSong] = useState<any | null>(null);
  const [previewSong, setPreviewSong] = useState<any | null>(null);

  const loadAllData = useCallback(async () => {
    try {
      setLoading(true);
      const [
        resSongs,
        resMoods,
        resScenes,
        resPlaylists,
        resShayari,
        resStats,
        resFeedback,
        resSuggestions,
        resSettings,
      ] = await Promise.all([
        fetch("/api/songs?status=all"),
        fetch("/api/admin/moods"),
        fetch("/api/admin/scenes"),
        fetch("/api/admin/playlists"),
        fetch("/api/admin/shayari"),
        fetch("/api/admin/stats"),
        fetch("/api/feedback"),
        fetch("/api/suggestions"),
        fetch("/api/admin/settings"),
      ]);

      // If any protected endpoint returns 401, redirect to login
      if (resStats.status === 401 || resSettings.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (resSongs.ok) setSongs((await resSongs.json()).songs || []);
      if (resMoods.ok) setMoods((await resMoods.json()).moods || []);
      if (resScenes.ok) setScenes((await resScenes.json()).scenes || []);
      if (resPlaylists.ok) setPlaylists((await resPlaylists.json()).playlists || []);
      if (resShayari.ok) setShayariList((await resShayari.json()).shayari || []);
      if (resStats.ok) setStats((await resStats.json()).stats || null);
      if (resFeedback.ok) setFeedback((await resFeedback.json()).feedback || []);
      if (resSuggestions.ok) setSuggestions((await resSuggestions.json()).suggestions || []);
      if (resSettings.ok) setSettings((await resSettings.json()).settings || null);
    } catch (e) {
      console.error("Failed to load admin data:", e);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const handleDeleteSong = async (id: string) => {
    if (!confirm("क्या आप वाकई इस गाने को हटाना चाहते हैं? (Delete this song?)")) return;
    const res = await fetch(`/api/songs/${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadAllData();
    }
  };

  const handleToggleSongStatus = async (song: any) => {
    const nextStatus = song.status === "active" ? "draft" : "active";
    const res = await fetch(`/api/songs/${song._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await loadAllData();
    }
  };

  const handleToggleSongFeatured = async (song: any) => {
    const res = await fetch(`/api/songs/${song._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: !song.featured }),
    });
    if (res.ok) {
      await loadAllData();
    }
  };

  const handleBulkSongAction = async (
    ids: string[],
    action: "activate" | "draft" | "delete" | "assignMood",
    moodSlug?: string
  ) => {
    const res = await fetch("/api/admin/songs/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, action, moodSlug }),
    });
    if (res.ok) {
      await loadAllData();
    }
  };

  const handleModerateSuggestion = async (id: string, status: "approved" | "rejected") => {
    await fetch(`/api/admin/suggestions/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await loadAllData();
  };

  const handleDeleteSuggestion = async (id: string) => {
    if (!confirm("Delete this suggestion?")) return;
    await fetch(`/api/admin/suggestions/${id}`, { method: "DELETE" });
    await loadAllData();
  };

  const handleModerateFeedback = async (id: string, status: "reviewed" | "archived") => {
    await fetch(`/api/admin/feedback/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await loadAllData();
  };

  const handleDeleteFeedback = async (id: string) => {
    if (!confirm("Delete this feedback entry?")) return;
    await fetch(`/api/admin/feedback/${id}`, { method: "DELETE" });
    await loadAllData();
  };

  const logoUrl = settings?.branding?.logoUrl || "/branding/tapri-logo.png";
  const siteName = settings?.siteName || "CHAI KI TAPRI";

  return (
    <div className="min-h-screen bg-chai-950 text-chai-100 flex">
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
        adminUser={adminUser}
        logoUrl={logoUrl}
        siteName={siteName}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top bar (Mobile hamburger + header) */}
        <header className="sticky top-0 z-30 bg-chai-950/90 backdrop-blur-md border-b border-chai-800 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-chai-900 border border-chai-800 text-amber-300"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <span>टपरी एडमिन पैनल</span>
                <span className="text-[10px] bg-amber-600/25 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-normal">
                  Phase 2 Secured
                </span>
              </h1>
            </div>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white px-3.5 py-2 rounded-lg text-xs font-semibold shadow-md transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Add Song</span>
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
          {loading && !stats ? (
            <div className="py-20 flex flex-col items-center justify-center text-amber-300 gap-2">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="text-xs">Loading live MongoDB data...</span>
            </div>
          ) : activeTab === "overview" ? (
            <OverviewPanel
              stats={stats}
              onNavigate={setActiveTab}
              onAddSong={() => setIsAddModalOpen(true)}
            />
          ) : activeTab === "songs" ? (
            <SongTable
              songs={songs}
              moods={moods}
              scenes={scenes}
              onEdit={(s) => setEditingSong(s)}
              onDelete={handleDeleteSong}
              onToggleStatus={handleToggleSongStatus}
              onToggleFeatured={handleToggleSongFeatured}
              onPreview={(s) => setPreviewSong(s)}
              onBulkAction={handleBulkSongAction}
              onAddNew={() => setIsAddModalOpen(true)}
            />
          ) : activeTab === "playlists" ? (
            <PlaylistsManager
              playlists={playlists}
              songs={songs}
              onRefresh={loadAllData}
            />
          ) : activeTab === "moods" ? (
            <MoodsManager moods={moods} onRefresh={loadAllData} />
          ) : activeTab === "scenes" ? (
            <ScenesManager scenes={scenes} moods={moods} onRefresh={loadAllData} />
          ) : activeTab === "shayari" ? (
            <ShayariManager
              shayariList={shayariList}
              moods={moods}
              onRefresh={loadAllData}
            />
          ) : activeTab === "media" ? (
            <MediaManager />
          ) : activeTab === "suggestions" ? (
            <div className="space-y-4 text-xs">
              <h2 className="text-sm font-semibold text-amber-200 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                <span>Visitor Song Suggestions ({suggestions.length})</span>
              </h2>
              {suggestions.length === 0 ? (
                <p className="text-chai-400">No song suggestions submitted yet.</p>
              ) : (
                <div className="grid gap-3">
                  {suggestions.map((s) => (
                    <div
                      key={s._id}
                      className="p-4 bg-chai-900/60 border border-chai-800 rounded-xl flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-white">
                            {s.songName || "Untitled suggestion"}
                          </p>
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-chai-950 border border-chai-800 text-amber-300 uppercase">
                            {s.status}
                          </span>
                        </div>
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-amber-400 underline break-all"
                        >
                          {s.url}
                        </a>
                        {s.message && (
                          <p className="text-chai-300">&ldquo;{s.message}&rdquo;</p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setIsAddModalOpen(true)}
                          className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg font-medium"
                        >
                          Analyze & Add
                        </button>
                        <button
                          onClick={() => handleModerateSuggestion(s._id, "approved")}
                          title="Approve"
                          className="p-1.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800/50"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleModerateSuggestion(s._id, "rejected")}
                          title="Reject"
                          className="p-1.5 rounded bg-zinc-800 text-zinc-300"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteSuggestion(s._id)}
                          title="Delete"
                          className="p-1.5 rounded text-rose-400 hover:bg-rose-950/40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === "feedback" ? (
            <div className="space-y-4 text-xs">
              <h2 className="text-sm font-semibold text-amber-200 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-400" />
                <span>Chai Pe Charcha / Feedback ({feedback.length})</span>
              </h2>
              {feedback.length === 0 ? (
                <p className="text-chai-400">No feedback entries yet.</p>
              ) : (
                <div className="grid gap-3">
                  {feedback.map((f) => (
                    <div
                      key={f._id}
                      className="p-4 bg-chai-900/60 border border-chai-800 rounded-xl flex flex-wrap items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-amber-300">
                            {f.name || "Tapri Yaar"}
                          </p>
                          <span className="text-[10px] text-chai-400">
                            {"☕".repeat(f.rating || 5)}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-chai-950 border border-chai-800 text-chai-300 uppercase">
                            {f.status}
                          </span>
                        </div>
                        {f.email && <p className="text-[11px] text-chai-400">{f.email}</p>}
                        <p className="text-white pt-1">{f.message}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        {f.status !== "reviewed" && (
                          <button
                            onClick={() => handleModerateFeedback(f._id, "reviewed")}
                            className="px-2.5 py-1 rounded bg-emerald-950/70 border border-emerald-800/50 text-emerald-300"
                          >
                            Mark Reviewed
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteFeedback(f._id)}
                          className="p-1.5 rounded text-rose-400 hover:bg-rose-950/40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === "branding" ? (
            <BrandingManager
              settings={settings}
              onSaved={(updated) => setSettings(updated)}
            />
          ) : activeTab === "profile" ? (
            <AdminProfilePanel
              onProfileUpdated={(u) => setAdminUser((prev: any) => ({ ...prev, ...u }))}
              onLoggedOutAll={() => router.replace("/admin/login")}
            />
          ) : activeTab === "settings" ? (
            <WebsiteSettingsPanel
              settings={settings}
              moods={moods}
              scenes={scenes}
              onSaved={(updated) => setSettings(updated)}
            />
          ) : activeTab === "health" ? (
            <DatabaseHealthPanel />
          ) : activeTab === "logs" ? (
            <ActivityLogsPanel />
          ) : null}
        </main>
      </div>

      {/* Modals */}
      <AddSongModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSongAdded={() => loadAllData()}
        moods={moods}
        scenes={scenes}
        playlists={playlists}
      />

      <SongEditorModal
        song={editingSong}
        isOpen={!!editingSong}
        onClose={() => setEditingSong(null)}
        onSongUpdated={() => loadAllData()}
        moods={moods}
        scenes={scenes}
        playlists={playlists}
      />

      <SongPreviewModal
        song={previewSong}
        onClose={() => setPreviewSong(null)}
      />
    </div>
  );
}
