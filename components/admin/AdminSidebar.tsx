"use client";

import React from "react";
import {
  LayoutDashboard,
  Music,
  PlusCircle,
  ListMusic,
  Sparkles,
  Palette,
  Quote,
  Image as ImageIcon,
  Lightbulb,
  MessageSquare,
  Paintbrush,
  UserCog,
  Settings,
  Database,
  ScrollText,
  LogOut,
  ExternalLink,
  X,
} from "lucide-react";

interface AdminSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  adminUser: any;
  logoUrl?: string;
  siteName?: string;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function AdminSidebar({
  activeTab,
  setActiveTab,
  onLogout,
  adminUser,
  logoUrl = "/branding/tapri-logo.png",
  siteName = "CHAI KI TAPRI",
  mobileOpen = false,
  onCloseMobile,
}: AdminSidebarProps) {
  const menuItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "songs", label: "Songs", icon: Music },
    { id: "add-song", label: "Add Song", icon: PlusCircle, badge: "AI" },
    { id: "playlists", label: "Playlists", icon: ListMusic },
    { id: "moods", label: "Moods", icon: Sparkles },
    { id: "scenes", label: "Scenes", icon: Palette },
    { id: "shayari", label: "Shayari", icon: Quote },
    { id: "media", label: "Artwork & Media", icon: ImageIcon },
    { id: "suggestions", label: "Song Suggestions", icon: Lightbulb },
    { id: "feedback", label: "Feedback", icon: MessageSquare },
    { id: "branding", label: "Branding", icon: Paintbrush },
    { id: "profile", label: "Admin Profile", icon: UserCog },
    { id: "settings", label: "Website Settings", icon: Settings },
    { id: "health", label: "Database & Health", icon: Database },
    { id: "logs", label: "Activity Logs", icon: ScrollText },
  ];

  const handleSelect = (id: string) => {
    setActiveTab(id);
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (
    <aside className="w-64 bg-chai-900 border-r border-chai-800 flex flex-col h-full select-none">
      {/* Brand Header */}
      <div className="p-4 border-b border-chai-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-chai-950 border border-amber-500/30 p-1 flex items-center justify-center shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoUrl}
              alt={siteName}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-amber-300 text-xs tracking-wide truncate">
              {siteName}
            </h1>
            <p className="text-[11px] text-chai-300 truncate">Admin Control Room</p>
          </div>
        </div>
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 text-chai-400 hover:text-white rounded-lg"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2.5 space-y-0.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? "bg-amber-600/25 text-amber-300 border border-amber-500/40 shadow-sm"
                  : "text-chai-200 hover:bg-chai-800/60 hover:text-white border border-transparent"
              }`}
            >
              <div className="flex items-center gap-2.5">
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

        <div className="pt-3 mt-3 border-t border-chai-800/80 space-y-1">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-chai-300 hover:bg-chai-800/60 hover:text-white transition"
          >
            <ExternalLink className="w-4 h-4 text-chai-400" />
            <span>Open Tapri Live ↗</span>
          </a>

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-rose-300 hover:bg-rose-950/50 hover:text-rose-200 transition font-medium"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      {/* Footer / User Profile */}
      <div className="p-3.5 border-t border-chai-800 bg-chai-950/70">
        <div className="flex items-center justify-between gap-2">
          <div className="truncate">
            <p className="text-xs font-semibold text-white truncate">
              {adminUser?.name || "Admin"}
            </p>
            <p className="text-[11px] text-chai-400 truncate">
              @{adminUser?.username || "admin"} • {adminUser?.role || "admin"}
            </p>
          </div>
          <button
            onClick={onLogout}
            title="Logout"
            className="p-2 text-chai-400 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <div className="hidden lg:block h-screen sticky top-0 shrink-0">
        {sidebarContent}
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
