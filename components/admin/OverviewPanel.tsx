"use client";

import React from "react";
import {
  Music,
  CheckCircle2,
  EyeOff,
  ListMusic,
  Sparkles,
  Palette,
  Quote,
  Lightbulb,
  MessageSquare,
  Plus,
  Database,
} from "lucide-react";

interface OverviewPanelProps {
  stats: any;
  onNavigate: (tab: string) => void;
  onAddSong: () => void;
}

export function OverviewPanel({ stats, onNavigate, onAddSong }: OverviewPanelProps) {
  const cards = [
    {
      label: "Total Songs",
      value: stats?.totalSongs ?? 0,
      sub: `${stats?.activeSongs ?? 0} Active • ${stats?.inactiveSongs ?? 0} Inactive`,
      icon: Music,
      color: "text-amber-400",
      tab: "songs",
    },
    {
      label: "Active Songs",
      value: stats?.activeSongs ?? 0,
      sub: "Live on Tapri radio",
      icon: CheckCircle2,
      color: "text-emerald-400",
      tab: "songs",
    },
    {
      label: "Inactive / Drafts",
      value: stats?.inactiveSongs ?? 0,
      sub: "Draft or archived",
      icon: EyeOff,
      color: "text-zinc-400",
      tab: "songs",
    },
    {
      label: "Total Playlists",
      value: stats?.totalPlaylists ?? 0,
      sub: "Curated collections",
      icon: ListMusic,
      color: "text-amber-300",
      tab: "playlists",
    },
    {
      label: "Total Moods",
      value: stats?.totalMoods ?? 0,
      sub: "Dynamic mood filters",
      icon: Sparkles,
      color: "text-orange-400",
      tab: "moods",
    },
    {
      label: "Total Scenes",
      value: stats?.totalScenes ?? 0,
      sub: "Tapri atmospheres",
      icon: Palette,
      color: "text-yellow-300",
      tab: "scenes",
    },
    {
      label: "Total Shayari",
      value: stats?.totalShayari ?? 0,
      sub: "Aaj Ki Shayari",
      icon: Quote,
      color: "text-rose-300",
      tab: "shayari",
    },
    {
      label: "Pending Suggestions",
      value: stats?.pendingSuggestions ?? 0,
      sub: "Visitor song requests",
      icon: Lightbulb,
      color: "text-sky-400",
      tab: "suggestions",
    },
    {
      label: "Unread Feedback",
      value: stats?.unreadFeedback ?? 0,
      sub: "Chai Pe Charcha",
      icon: MessageSquare,
      color: "text-purple-400",
      tab: "feedback",
    },
  ];

  const recentSongs = stats?.recentlyAddedSongs || [];

  return (
    <div className="space-y-6">
      {/* Quick Actions Banner */}
      <div className="bg-gradient-to-r from-chai-900 via-[#2B170D] to-chai-900 border border-amber-500/25 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-lg">
        <div>
          <h2 className="text-base font-bold text-amber-200">
            Tapri Control Overview
          </h2>
          <p className="text-xs text-chai-300 mt-0.5 flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              MongoDB Status:{" "}
              <strong className={stats?.isDbConnected ? "text-emerald-400" : "text-rose-400"}>
                {stats?.isDbConnected ? "Connected & Live" : "Disconnected"}
              </strong>
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onAddSong}
            className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-lg text-xs font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Song</span>
          </button>
          <button
            onClick={() => onNavigate("branding")}
            className="px-3.5 py-2 rounded-lg bg-chai-950 border border-chai-800 hover:border-amber-500/50 text-xs text-amber-200 transition"
          >
            Edit Branding
          </button>
          <button
            onClick={() => onNavigate("health")}
            className="px-3.5 py-2 rounded-lg bg-chai-950 border border-chai-800 hover:border-amber-500/50 text-xs text-chai-200 transition"
          >
            DB Health
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3.5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              onClick={() => onNavigate(c.tab)}
              className="text-left bg-chai-900/70 hover:bg-chai-900 border border-chai-800 hover:border-amber-500/40 p-4 rounded-xl transition group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium text-chai-300 group-hover:text-white">
                  {c.label}
                </span>
                <Icon className={`w-4 h-4 ${c.color}`} />
              </div>
              <p className="text-2xl font-bold text-white">{c.value}</p>
              <p className="text-[10px] text-chai-400 mt-1 truncate">{c.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Recently Added Songs */}
      <div className="bg-chai-900/60 border border-chai-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-amber-200">
            Recently Added Songs
          </h3>
          <button
            onClick={() => onNavigate("songs")}
            className="text-xs text-amber-400 hover:text-amber-300"
          >
            View All →
          </button>
        </div>

        {recentSongs.length === 0 ? (
          <p className="text-xs text-chai-400 py-4">No songs recorded in MongoDB yet.</p>
        ) : (
          <div className="divide-y divide-chai-800/60">
            {recentSongs.map((s: any) => (
              <div
                key={s._id}
                className="py-3 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={s.artworkUrl || s.thumbnailUrl || "/scenes/main-tapri.jpg"}
                    alt={s.title}
                    className="w-10 h-10 rounded-lg object-cover border border-chai-800 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-white truncate">{s.title}</p>
                    <p className="text-[11px] text-chai-400 truncate">
                      {s.artist} • {s.sourceType}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                      s.status === "active"
                        ? "bg-emerald-950/70 text-emerald-400 border border-emerald-800/50"
                        : "bg-zinc-800 text-zinc-400"
                    }`}
                  >
                    {s.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
