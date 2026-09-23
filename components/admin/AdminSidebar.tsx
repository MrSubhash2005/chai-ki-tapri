"use client";

import React from "react";
import {
  LayoutDashboard,
  Music,
  PlusCircle,
  Sparkles,
  Palette,
  Quote,
  MessageSquare,
  Lightbulb,
  LogOut,
  Coffee,
  ExternalLink,
} from "lucide-react";

interface AdminSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  adminUser: any;
}

export function AdminSidebar({
  activeTab,
  setActiveTab,
  onLogout,
  adminUser,
}: AdminSidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "songs", label: "Songs Catalogue", icon: Music },
    { id: "add-song", label: "Add Song (AI)", icon: PlusCircle, badge: "AI" },
    { id: "moods", label: "Moods", icon: Sparkles },
    { id: "scenes", label: "Scenes", icon: Palette },
    { id: "shayari", label: "Shayari", icon: Quote },
    { id: "suggestions", label: "Suggestions", icon: Lightbulb },
    { id: "feedback", label: "Feedback", icon: MessageSquare },
  ];

  return (
    <aside className="w-64 bg-chai-900 border-r border-chai-800 flex flex-col h-screen sticky top-0 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-chai-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center text-white shadow-md">
            <Coffee className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-amber-300 text-sm tracking-wide">CHAI KI TAPRI</h1>
            <p className="text-[11px] text-chai-300">Admin Control Room</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? "bg-amber-600/25 text-amber-300 border border-amber-500/40 shadow-sm"
                  : "text-chai-200 hover:bg-chai-800/60 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? "text-amber-400" : "text-chai-400"}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/30">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-4 mt-4 border-t border-chai-800/80">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-xs text-chai-300 hover:bg-chai-800/60 hover:text-white transition"
          >
            <ExternalLink className="w-4 h-4 text-chai-400" />
            <span>Open Tapri Live ↗</span>
          </a>
        </div>
      </nav>

      {/* Footer / User Profile & Logout */}
      <div className="p-4 border-t border-chai-800 bg-chai-950/60">
        <div className="flex items-center justify-between">
          <div className="truncate pr-2">
            <p className="text-xs font-semibold text-white truncate">{adminUser?.name || "Admin"}</p>
            <p className="text-[11px] text-chai-400 truncate">{adminUser?.email || "admin@chaikitapri.in"}</p>
          </div>
          <button
            onClick={onLogout}
            title="Logout"
            className="p-2 text-chai-400 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
