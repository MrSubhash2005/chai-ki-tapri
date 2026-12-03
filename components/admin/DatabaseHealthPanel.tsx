"use client";

import React, { useState, useEffect } from "react";
import { Database, RefreshCw, CheckCircle2, AlertTriangle, Activity } from "lucide-react";

export function DatabaseHealthPanel() {
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadHealth = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/health");
      if (res.ok) {
        const data = await res.json();
        setHealth(data.health);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHealth();
  }, []);

  return (
    <div className="space-y-5 max-w-4xl text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-amber-200 flex items-center gap-2">
            <Database className="w-4 h-4 text-amber-400" />
            <span>Database & System Health</span>
          </h2>
          <p className="text-xs text-chai-400">
            Live MongoDB connectivity, latency diagnostics, and collection document counts.
          </p>
        </div>
        <button
          onClick={loadHealth}
          disabled={loading}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-chai-900 border border-chai-800 hover:border-amber-500/50 text-amber-300"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Run Health Check</span>
        </button>
      </div>

      {health && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-chai-900/70 border border-chai-800 rounded-xl p-4">
              <p className="text-chai-400 mb-1">Connection Status</p>
              <p
                className={`text-base font-bold flex items-center gap-1.5 ${
                  health.connected ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {health.connected ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <AlertTriangle className="w-4 h-4" />
                )}
                <span className="uppercase">{health.state}</span>
              </p>
            </div>

            <div className="bg-chai-900/70 border border-chai-800 rounded-xl p-4">
              <p className="text-chai-400 mb-1">Database Name</p>
              <p className="text-base font-bold text-white">
                {health.databaseName || "Unavailable"}
              </p>
            </div>

            <div className="bg-chai-900/70 border border-chai-800 rounded-xl p-4">
              <p className="text-chai-400 mb-1">Ping Latency</p>
              <p className="text-base font-bold text-amber-300 flex items-center gap-1.5">
                <Activity className="w-4 h-4" />
                <span>{health.latencyMs !== null ? `${health.latencyMs} ms` : "—"}</span>
              </p>
            </div>

            <div className="bg-chai-900/70 border border-chai-800 rounded-xl p-4">
              <p className="text-chai-400 mb-1">Last Successful Check</p>
              <p className="text-xs font-semibold text-chai-200 mt-1">
                {health.lastHealthCheck
                  ? new Date(health.lastHealthCheck).toLocaleString()
                  : "Never"}
              </p>
            </div>
          </div>

          {health.safeError && (
            <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-800 text-rose-200">
              <strong>Diagnostic Notice:</strong> {health.safeError}
            </div>
          )}

          {health.collections && (
            <div className="bg-chai-900/60 border border-chai-800 rounded-xl p-5">
              <h3 className="font-bold text-amber-200 mb-4">MongoDB Collection Counts</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {Object.entries(health.collections).map(([name, count]) => (
                  <div
                    key={name}
                    className="bg-chai-950/70 border border-chai-800 rounded-lg p-3 flex items-center justify-between"
                  >
                    <span className="capitalize text-chai-300">{name}</span>
                    <span className="font-bold text-amber-300 text-sm">
                      {String(count)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
