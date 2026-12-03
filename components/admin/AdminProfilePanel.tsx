"use client";

import React, { useState, useEffect } from "react";
import { UserCog, Lock, Check, Loader2, LogOut, ShieldAlert } from "lucide-react";

interface AdminProfilePanelProps {
  onProfileUpdated: (user: any) => void;
  onLoggedOutAll: () => void;
}

export function AdminProfilePanel({
  onProfileUpdated,
  onLoggedOutAll,
}: AdminProfilePanelProps) {
  const [profile, setProfile] = useState({
    name: "",
    username: "",
    email: "",
    bio: "",
    role: "",
    lastLoginAt: "",
    passwordChangedAt: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingPw, setSavingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/profile")
      .then((r) => r.json())
      .then((d) => {
        if (d?.profile) {
          setProfile({
            name: d.profile.name || "",
            username: d.profile.username || "",
            email: d.profile.email || "",
            bio: d.profile.bio || "",
            role: d.profile.role || "admin",
            lastLoginAt: d.profile.lastLoginAt || "",
            passwordChangedAt: d.profile.passwordChangedAt || "",
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      setProfileErr(null);
      setProfileMsg(null);
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Update failed");
      setProfileMsg("Admin profile updated.");
      onProfileUpdated(data.profile);
    } catch (err: any) {
      setProfileErr(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwErr("New password and confirmation do not match.");
      return;
    }
    try {
      setSavingPw(true);
      setPwErr(null);
      setPwMsg(null);
      const res = await fetch("/api/admin/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Password change failed");
      setPwMsg(data.message);
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err: any) {
      setPwErr(err.message);
    } finally {
      setSavingPw(false);
    }
  };

  const handleLogoutAll = async () => {
    if (!confirm("Revoke all active sessions including this browser?")) return;
    const res = await fetch("/api/admin/profile/logout-all", { method: "POST" });
    if (res.ok) {
      onLoggedOutAll();
    }
  };

  return (
    <div className="space-y-6 max-w-3xl text-xs">
      <div>
        <h2 className="text-sm font-semibold text-amber-200 flex items-center gap-2">
          <UserCog className="w-4 h-4 text-amber-400" />
          <span>Admin Profile & Session Security</span>
        </h2>
        <p className="text-xs text-chai-400">
          Manage your administrator account details, password, and active sessions.
        </p>
      </div>

      {/* Profile Info */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-chai-900/60 border border-chai-800 rounded-xl p-5 space-y-4"
      >
        <h3 className="font-bold text-amber-200">Account Details</h3>
        {profileErr && <p className="text-rose-400">{profileErr}</p>}
        {profileMsg && <p className="text-emerald-400">{profileMsg}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-chai-300 mb-1">Display Name</label>
            <input
              type="text"
              required
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-chai-300 mb-1">Username</label>
            <input
              type="text"
              required
              value={profile.username}
              onChange={(e) => setProfile({ ...profile, username: e.target.value })}
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-chai-300 mb-1">Email</label>
            <input
              type="email"
              required
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-chai-300 mb-1">Admin Bio / Notes</label>
          <textarea
            rows={2}
            value={profile.bio}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-[11px] text-chai-400">
            Role: <strong className="text-amber-300 uppercase">{profile.role}</strong>
            {profile.lastLoginAt
              ? ` • Last login: ${new Date(profile.lastLoginAt).toLocaleString()}`
              : ""}
          </span>
          <button
            type="submit"
            disabled={savingProfile}
            className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-lg font-semibold"
          >
            {savingProfile ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
            <span>Save Profile</span>
          </button>
        </div>
      </form>

      {/* Change Password */}
      <form
        onSubmit={handleChangePassword}
        className="bg-chai-900/60 border border-chai-800 rounded-xl p-5 space-y-4"
      >
        <h3 className="font-bold text-amber-200 flex items-center gap-2">
          <Lock className="w-4 h-4 text-amber-400" />
          <span>Change Password</span>
        </h3>
        <p className="text-[11px] text-chai-400">
          Minimum 8 characters including uppercase, lowercase, and a number. Changing your password invalidates all older sessions.
        </p>
        {pwErr && <p className="text-rose-400">{pwErr}</p>}
        {pwMsg && <p className="text-emerald-400">{pwMsg}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-chai-300 mb-1">Current Password</label>
            <input
              type="password"
              required
              value={pwForm.currentPassword}
              onChange={(e) =>
                setPwForm({ ...pwForm, currentPassword: e.target.value })
              }
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-chai-300 mb-1">New Password</label>
            <input
              type="password"
              required
              value={pwForm.newPassword}
              onChange={(e) =>
                setPwForm({ ...pwForm, newPassword: e.target.value })
              }
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-chai-300 mb-1">Confirm New Password</label>
            <input
              type="password"
              required
              value={pwForm.confirmPassword}
              onChange={(e) =>
                setPwForm({ ...pwForm, confirmPassword: e.target.value })
              }
              className="w-full bg-chai-950 border border-chai-800 rounded-lg px-3 py-2 text-white"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingPw}
            className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-lg font-semibold"
          >
            {savingPw ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Lock className="w-3.5 h-3.5" />}
            <span>Update Password</span>
          </button>
        </div>
      </form>

      {/* Session Security */}
      <div className="bg-rose-950/20 border border-rose-900/50 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-bold text-rose-300 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" />
            <span>Session Security</span>
          </h3>
          <p className="text-[11px] text-chai-300">
            Immediately invalidate all active JWT cookies across all browsers and devices.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogoutAll}
          className="flex items-center gap-2 bg-rose-700 hover:bg-rose-600 text-white px-4 py-2 rounded-lg font-semibold"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout All Sessions</span>
        </button>
      </div>
    </div>
  );
}
