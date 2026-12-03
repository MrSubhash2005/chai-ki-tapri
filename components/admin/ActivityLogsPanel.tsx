"use client";

import React, { useState, useEffect } from "react";
import { ScrollText, RefreshCw } from "lucide-react";

export function ActivityLogsPanel() {
  const [logs, setLogs] = useState<any[]>([]);
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/logs?limit=80&category=${category}`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-amber-200 flex items-center gap-2">
            <ScrollText className="w-4 h-4 text-amber-400" />
            <span>Security & Activity Logs</span>
          </h2>
          <p className="text-xs text-chai-400">
            Audit trail of authentication events, catalog edits, and branding changes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-chai-950 border border-chai-800 rounded-lg px-2.5 py-2 text-xs text-chai-200"
          >
            <option value="all">All Categories</option>
            <option value="auth">Authentication</option>
            <option value="song">Songs</option>
            <option value="mood">Moods</option>
            <option value="playlist">Playlists</option>
            <option value="scene">Scenes</option>
            <option value="shayari">Shayari</option>
            <option value="branding">Branding</option>
            <option value="settings">Settings</option>
            <option value="media">Media</option>
            <option value="profile">Profile</option>
          </select>
          <button
            onClick={loadLogs}
            className="p-2 rounded-lg bg-chai-900 border border-chai-800 text-amber-300 hover:border-amber-500/50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      <div className="bg-chai-900/60 border border-chai-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-chai-950 border-b border-chai-800 text-chai-300">
              <tr>
                <th className="py-2.5 px-4">Time</th>
                <th className="py-2.5 px-4">Action</th>
                <th className="py-2.5 px-4">Actor</th>
                <th className="py-2.5 px-4">Details</th>
                <th className="py-2.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-chai-800/60">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-chai-400">
                    No activity logs recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-chai-800/30">
                    <td className="py-2.5 px-4 text-chai-400 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-amber-300">
                      {log.action}
                    </td>
                    <td className="py-2.5 px-4 text-chai-200">
                      {log.actorEmail || "system"}
                    </td>
                    <td className="py-2.5 px-4 text-white">{log.details}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          log.status === "failure"
                            ? "bg-rose-950/70 text-rose-400"
                            : log.status === "warning"
                            ? "bg-amber-950/70 text-amber-400"
                            : "bg-emerald-950/70 text-emerald-400"
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
