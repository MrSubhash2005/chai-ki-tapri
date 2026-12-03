"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Lock,
  User,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [branding, setBranding] = useState<{
    siteName: string;
    logoUrl: string;
  }>({
    siteName: "CHAI KI TAPRI",
    logoUrl: "/branding/tapri-logo.png",
  });

  useEffect(() => {
    // Check if already authenticated
    fetch("/api/auth/me")
      .then((res) => {
        if (res.ok) router.replace("/admin");
      })
      .catch(() => {});

    // Load dynamic branding logo
    fetch("/api/settings/public")
      .then((r) => r.json())
      .then((d) => {
        if (d?.settings) {
          setBranding({
            siteName: d.settings.siteName || "CHAI KI TAPRI",
            logoUrl: d.settings.branding?.logoUrl || "/branding/tapri-logo.png",
          });
        }
      })
      .catch(() => {});
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError("Please enter your username/email and password.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Invalid credentials.");
      }

      router.replace("/admin");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-chai-950 via-[#190E08] to-chai-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-chai-900/95 border border-chai-800 rounded-2xl p-7 sm:p-8 shadow-2xl backdrop-blur-md">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-24 h-24 rounded-2xl bg-chai-950/80 border border-amber-500/30 p-2 flex items-center justify-center shadow-bulb mb-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={branding.logoUrl}
              alt={branding.siteName}
              className="w-full h-full object-contain drop-shadow-[0_4px_12px_rgba(245,158,11,0.35)]"
            />
          </div>
          <h1 className="text-xl font-bold text-amber-200 tracking-wide">
            {branding.siteName}
          </h1>
          <p className="text-xs text-chai-300 mt-1 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>Secure Admin Control Room</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
          {error && (
            <div
              role="alert"
              className="p-3 bg-rose-950/70 border border-rose-800 text-rose-200 rounded-lg text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="admin-identifier"
              className="block text-xs font-semibold text-chai-200 mb-1.5"
            >
              Username or Email
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-chai-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="admin-identifier"
                type="text"
                required
                autoComplete="username"
                placeholder="Enter admin username or email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full bg-chai-950 border border-chai-800 rounded-lg pl-9 pr-3 py-2.5 text-xs text-white placeholder-chai-500 focus:outline-none focus:border-amber-500 transition"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-chai-200 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-chai-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-chai-950 border border-chai-800 rounded-lg pl-9 pr-9 py-2.5 text-xs text-white placeholder-chai-500 focus:outline-none focus:border-amber-500 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-chai-400 hover:text-amber-300 p-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 disabled:opacity-50 text-white py-2.5 rounded-lg text-xs font-semibold shadow-lg transition"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying credentials...</span>
              </>
            ) : (
              <span>Sign In to Admin Panel</span>
            )}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-chai-800/80 flex items-center justify-between text-[11px] text-chai-400">
          <a
            href="/"
            className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Tapri</span>
          </a>
          <span>Protected by MongoDB Auth</span>
        </div>
      </div>
    </div>
  );
}
