"use client";

import React, { useState } from "react";
import {
  Search,
  Filter,
  Trash2,
  Edit2,
  CheckCircle,
  XCircle,
  ExternalLink,
  Plus,
} from "lucide-react";

interface SongTableProps {
  songs: any[];
  moods: any[];
  scenes: any[];
  onEdit: (song: any) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (song: any) => void;
  onAddNew: () => void;
}

export function SongTable({
  songs,
  moods,
  scenes,
  onEdit,
  onDelete,
  onToggleStatus,
  onAddNew,
}: SongTableProps) {
  const [search, setSearch] = useState("");
  const [selectedMood, setSelectedMood] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const filteredSongs = songs.filter((s) => {
    const matchesSearch =
      s.title?.toLowerCase().includes(search.toLowerCase()) ||
      s.artist?.toLowerCase().includes(search.toLowerCase()) ||
      s.tags?.some((t: string) => t.toLowerCase().includes(search.toLowerCase()));

    const matchesMood =
      selectedMood === "all" || s.moods?.includes(selectedMood);

    const matchesStatus =
      selectedStatus === "all" || s.status === selectedStatus;

    return matchesSearch && matchesMood && matchesStatus;
  });

  const getSceneName = (sceneId: string) => {
    const found = scenes.find((sc) => sc.slug === sceneId || sc._id === sceneId);
    return found ? found.name : sceneId;
  };

  return (
    <div className="space-y-4">
      {/* Top action & filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-chai-900/60 p-4 rounded-xl border border-chai-800">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-chai-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search songs, artists, tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-chai-950 border border-chai-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-chai-400 focus:outline-none focus:border-amber-500 transition"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-chai-400" />
            <select
              value={selectedMood}
              onChange={(e) => setSelectedMood(e.target.value)}
              className="bg-chai-950 border border-chai-800 rounded-lg px-2.5 py-2 text-xs text-chai-200 focus:outline-none focus:border-amber-500"
            >
              <option value="all">All Moods</option>
              {moods.map((m) => (
                <option key={m.slug || m._id} value={m.slug}>
                  {m.name} ({m.displayNameHindi})
                </option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-chai-950 border border-chai-800 rounded-lg px-2.5 py-2 text-xs text-chai-200 focus:outline-none focus:border-amber-500"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="draft">Draft Only</option>
            </select>
          </div>
        </div>

        <button
          onClick={onAddNew}
          className="flex items-center gap-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-md transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Song with AI</span>
        </button>
      </div>

      {/* Songs Table */}
      <div className="bg-chai-900/60 rounded-xl border border-chai-800 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-chai-950 border-b border-chai-800 text-chai-300 font-medium">
              <tr>
                <th className="py-3 px-4">Artwork</th>
                <th className="py-3 px-4">Title & Artist</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4">Moods</th>
                <th className="py-3 px-4">Scene</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-chai-800/60">
              {filteredSongs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-chai-400">
                    कोई गाना नहीं मिला (No songs found matching your search)
                  </td>
                </tr>
              ) : (
                filteredSongs.map((song) => {
                  const isActive = song.status === "active";
                  return (
                    <tr
                      key={song._id}
                      className="hover:bg-chai-800/30 transition group"
                    >
                      {/* Artwork thumbnail */}
                      <td className="py-3 px-4">
                        <div className="w-12 h-8 rounded bg-chai-950 overflow-hidden border border-chai-800 relative">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={song.thumbnailUrl || "/scenes/main-tapri.jpg"}
                            alt={song.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </td>

                      {/* Title & Artist */}
                      <td className="py-3 px-4">
                        <p className="font-semibold text-white group-hover:text-amber-300 transition">
                          {song.title}
                        </p>
                        <p className="text-[11px] text-chai-300">{song.artist}</p>
                      </td>

                      {/* Source */}
                      <td className="py-3 px-4">
                        <a
                          href={song.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-rose-950/60 text-rose-300 border border-rose-800/50 hover:bg-rose-900/60 transition"
                        >
                          <span>{song.sourceType || "youtube"}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </td>

                      {/* Mood Badges */}
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {song.moods?.map((m: string) => (
                            <span
                              key={m}
                              className="text-[10px] px-1.5 py-0.5 rounded bg-amber-950/70 text-amber-300 border border-amber-800/40"
                            >
                              {m}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Scene */}
                      <td className="py-3 px-4">
                        <span className="text-[11px] text-chai-200">
                          {getSceneName(song.sceneId)}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <button
                          onClick={() => onToggleStatus(song)}
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold transition ${
                            isActive
                              ? "bg-emerald-950/60 text-emerald-400 border border-emerald-800/50"
                              : "bg-zinc-800/60 text-zinc-400 border border-zinc-700/50"
                          }`}
                        >
                          {isActive ? (
                            <>
                              <CheckCircle className="w-2.5 h-2.5" />
                              <span>Active</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-2.5 h-2.5" />
                              <span>Draft</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => onEdit(song)}
                            title="Edit Song"
                            className="p-1.5 rounded-lg text-chai-300 hover:text-amber-300 hover:bg-amber-950/40 transition"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDelete(song._id)}
                            title="Delete Song"
                            className="p-1.5 rounded-lg text-chai-400 hover:text-rose-400 hover:bg-rose-950/40 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
