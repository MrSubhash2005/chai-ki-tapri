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
  Play,
  Star,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface SongTableProps {
  songs: any[];
  moods: any[];
  scenes: any[];
  onEdit: (song: any) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (song: any) => void;
  onToggleFeatured: (song: any) => void;
  onPreview: (song: any) => void;
  onBulkAction: (
    ids: string[],
    action: "activate" | "draft" | "delete" | "assignMood",
    moodSlug?: string
  ) => Promise<void>;
  onAddNew: () => void;
}

export function SongTable({
  songs,
  moods,
  scenes,
  onEdit,
  onDelete,
  onToggleStatus,
  onToggleFeatured,
  onPreview,
  onBulkAction,
  onAddNew,
}: SongTableProps) {
  const [search, setSearch] = useState("");
  const [selectedMood, setSelectedMood] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedScene, setSelectedScene] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkMood, setBulkMood] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const filteredSongs = songs.filter((s) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      s.title?.toLowerCase().includes(q) ||
      s.artist?.toLowerCase().includes(q) ||
      s.album?.toLowerCase().includes(q) ||
      s.tags?.some((t: string) => t.toLowerCase().includes(q));

    const matchesMood = selectedMood === "all" || s.moods?.includes(selectedMood);
    const matchesStatus = selectedStatus === "all" || s.status === selectedStatus;
    const matchesScene = selectedScene === "all" || s.sceneId === selectedScene;

    return matchesSearch && matchesMood && matchesStatus && matchesScene;
  });

  const totalPages = Math.max(1, Math.ceil(filteredSongs.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedSongs = filteredSongs.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const getSceneName = (sceneId: string) => {
    const found = scenes.find((sc) => sc.slug === sceneId || sc._id === sceneId);
    return found ? found.name : sceneId;
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllPage = () => {
    const pageIds = paginatedSongs.map((s) => s._id);
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const runBulk = async (action: "activate" | "draft" | "delete" | "assignMood") => {
    if (selectedIds.length === 0) return;
    if (action === "delete" && !confirm(`Delete ${selectedIds.length} selected song(s)?`)) {
      return;
    }
    if (action === "assignMood" && !bulkMood) return;
    await onBulkAction(selectedIds, action, bulkMood || undefined);
    setSelectedIds([]);
  };

  return (
    <div className="space-y-4">
      {/* Top filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-chai-900/60 p-4 rounded-xl border border-chai-800">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px]">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-chai-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search songs, artists, albums, tags..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full bg-chai-950 border border-chai-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-chai-400 focus:outline-none focus:border-amber-500 transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Filter className="w-4 h-4 text-chai-400 hidden sm:block" />
            <select
              value={selectedMood}
              onChange={(e) => {
                setSelectedMood(e.target.value);
                setPage(1);
              }}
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
              value={selectedScene}
              onChange={(e) => {
                setSelectedScene(e.target.value);
                setPage(1);
              }}
              className="bg-chai-950 border border-chai-800 rounded-lg px-2.5 py-2 text-xs text-chai-200 focus:outline-none focus:border-amber-500"
            >
              <option value="all">All Scenes</option>
              {scenes.map((sc) => (
                <option key={sc.slug} value={sc.slug}>
                  {sc.name}
                </option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setPage(1);
              }}
              className="bg-chai-950 border border-chai-800 rounded-lg px-2.5 py-2 text-xs text-chai-200 focus:outline-none focus:border-amber-500"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="draft">Draft Only</option>
              <option value="archived">Archived</option>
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

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-amber-950/50 border border-amber-500/40 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-semibold text-amber-200">
            {selectedIds.length} song(s) selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => runBulk("activate")}
              className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-medium"
            >
              Publish All
            </button>
            <button
              onClick={() => runBulk("draft")}
              className="px-3 py-1.5 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-white font-medium"
            >
              Move to Draft
            </button>
            <div className="flex items-center gap-1">
              <select
                value={bulkMood}
                onChange={(e) => setBulkMood(e.target.value)}
                className="bg-chai-950 border border-chai-800 rounded-lg px-2 py-1.5 text-xs text-chai-200"
              >
                <option value="">Assign mood...</option>
                {moods.map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.name}
                  </option>
                ))}
              </select>
              <button
                onClick={() => runBulk("assignMood")}
                disabled={!bulkMood}
                className="px-2.5 py-1.5 rounded-lg bg-amber-600 disabled:opacity-50 text-white font-medium"
              >
                Apply
              </button>
            </div>
            <button
              onClick={() => runBulk("delete")}
              className="px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-medium"
            >
              Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* Songs Table */}
      <div className="bg-chai-900/60 rounded-xl border border-chai-800 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-chai-950 border-b border-chai-800 text-chai-300 font-medium">
              <tr>
                <th className="py-3 px-3 w-8">
                  <input
                    type="checkbox"
                    checked={
                      paginatedSongs.length > 0 &&
                      paginatedSongs.every((s) => selectedIds.includes(s._id))
                    }
                    onChange={toggleSelectAllPage}
                    aria-label="Select all songs on page"
                  />
                </th>
                <th className="py-3 px-3">Artwork</th>
                <th className="py-3 px-3">Title & Artist</th>
                <th className="py-3 px-3">Source</th>
                <th className="py-3 px-3">Moods</th>
                <th className="py-3 px-3">Scene</th>
                <th className="py-3 px-3">Featured</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-chai-800/60">
              {paginatedSongs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-chai-400">
                    कोई गाना नहीं मिला (No songs found matching your search)
                  </td>
                </tr>
              ) : (
                paginatedSongs.map((song) => {
                  const isActive = song.status === "active";
                  return (
                    <tr
                      key={song._id}
                      className="hover:bg-chai-800/30 transition group"
                    >
                      <td className="py-3 px-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(song._id)}
                          onChange={() => toggleSelect(song._id)}
                          aria-label={`Select ${song.title}`}
                        />
                      </td>

                      <td className="py-3 px-3">
                        <div className="w-12 h-9 rounded bg-chai-950 overflow-hidden border border-chai-800 relative">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={song.artworkUrl || song.thumbnailUrl || "/scenes/main-tapri.jpg"}
                            alt={song.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <p className="font-semibold text-white group-hover:text-amber-300 transition">
                          {song.title}
                        </p>
                        <p className="text-[11px] text-chai-300">
                          {song.artist}
                          {song.year ? ` • ${song.year}` : ""}
                        </p>
                      </td>

                      <td className="py-3 px-3">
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

                      <td className="py-3 px-3">
                        <div className="flex flex-wrap gap-1 max-w-[180px]">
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

                      <td className="py-3 px-3">
                        <span className="text-[11px] text-chai-200">
                          {getSceneName(song.sceneId)}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <button
                          onClick={() => onToggleFeatured(song)}
                          title="Toggle Featured"
                          className={`p-1.5 rounded-lg border transition ${
                            song.featured
                              ? "bg-amber-500/20 border-amber-500/50 text-amber-300"
                              : "bg-chai-950/60 border-chai-800 text-chai-500 hover:text-amber-300"
                          }`}
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              song.featured ? "fill-amber-400" : ""
                            }`}
                          />
                        </button>
                      </td>

                      <td className="py-3 px-3">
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
                              <span>{song.status || "Draft"}</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => onPreview(song)}
                            title="Preview Song"
                            className="p-1.5 rounded-lg text-chai-300 hover:text-emerald-300 hover:bg-emerald-950/40 transition"
                          >
                            <Play className="w-3.5 h-3.5" />
                          </button>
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

        {/* Pagination */}
        <div className="p-3 border-t border-chai-800 bg-chai-950/60 flex items-center justify-between text-xs text-chai-400">
          <span>
            Showing {paginatedSongs.length} of {filteredSongs.length} songs
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="p-1.5 rounded-lg border border-chai-800 disabled:opacity-40 hover:text-white"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-chai-200 font-medium">
              Page {safePage} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="p-1.5 rounded-lg border border-chai-800 disabled:opacity-40 hover:text-white"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
