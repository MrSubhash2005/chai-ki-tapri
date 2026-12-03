import { connectToDatabase, getDatabaseHealth } from "./connection";
import { Song } from "@/models/Song";
import { Mood } from "@/models/Mood";
import { Scene } from "@/models/Scene";
import { Playlist } from "@/models/Playlist";
import { Shayari } from "@/models/Shayari";
import { Feedback } from "@/models/Feedback";
import { SongSuggestion } from "@/models/SongSuggestion";
import { Settings } from "@/models/Settings";
import { AdminUser } from "@/models/AdminUser";
import { ActivityLog } from "@/models/ActivityLog";
import { MediaAsset } from "@/models/MediaAsset";
import {
  INITIAL_SONGS,
  INITIAL_MOODS,
  INITIAL_SCENES,
  INITIAL_SHAYARI,
  INITIAL_PLAYLISTS,
  DEFAULT_PUBLIC_SETTINGS,
} from "./mockData";

async function requireDb() {
  const db = await connectToDatabase();
  if (!db) {
    throw new Error(
      "MongoDB is not connected. Persistent operation cannot be completed."
    );
  }
  return db;
}

function canUseDemoFallback(): boolean {
  return process.env.NODE_ENV !== "production" && !process.env.MONGODB_URI;
}

export const TapriRepository = {
  // ================= ACTIVITY LOGS =================
  async logActivity(entry: {
    action: string;
    category:
      | "auth"
      | "song"
      | "mood"
      | "playlist"
      | "scene"
      | "shayari"
      | "branding"
      | "settings"
      | "media"
      | "profile"
      | "moderation";
    actorId?: string;
    actorEmail?: string;
    details: string;
    ip?: string;
    status?: "success" | "failure" | "warning";
  }) {
    try {
      const db = await connectToDatabase();
      if (!db) return null;
      return await ActivityLog.create({
        ...entry,
        status: entry.status || "success",
      });
    } catch (e) {
      console.error("Failed to record activity log:", e);
      return null;
    }
  },

  async getActivityLogs(limit = 50, category?: string) {
    await requireDb();
    const query: any = {};
    if (category && category !== "all") {
      query.category = category;
    }
    return await ActivityLog.find(query)
      .sort({ createdAt: -1 })
      .limit(Math.min(limit, 200))
      .lean();
  },

  // ================= SETTINGS & BRANDING =================
  async getSettings(): Promise<any> {
    const db = await connectToDatabase();
    if (db) {
      let settings = await Settings.findOne({ key: "global" }).lean();
      if (!settings) {
        settings = await Settings.findOneAndUpdate(
          { key: "global" },
          { $setOnInsert: DEFAULT_PUBLIC_SETTINGS },
          { upsert: true, new: true }
        ).lean();
      }
      return settings;
    }
    if (canUseDemoFallback()) {
      return DEFAULT_PUBLIC_SETTINGS;
    }
    throw new Error("MongoDB unavailable while reading settings.");
  },

  async updateSettings(patch: any): Promise<any> {
    await requireDb();
    const existing = await this.getSettings();
    const merged = {
      ...existing,
      ...patch,
      branding: {
        ...(existing?.branding || DEFAULT_PUBLIC_SETTINGS.branding),
        ...(patch?.branding || {}),
      },
      seo: {
        ...(existing?.seo || DEFAULT_PUBLIC_SETTINGS.seo),
        ...(patch?.seo || {}),
      },
      developer: {
        ...(existing?.developer || DEFAULT_PUBLIC_SETTINGS.developer),
        ...(patch?.developer || {}),
      },
      socialLinks: {
        ...(existing?.socialLinks || DEFAULT_PUBLIC_SETTINGS.socialLinks),
        ...(patch?.socialLinks || {}),
      },
      general: {
        ...(existing?.general || DEFAULT_PUBLIC_SETTINGS.general),
        ...(patch?.general || {}),
      },
      audioDefaults: {
        ...(existing?.audioDefaults || DEFAULT_PUBLIC_SETTINGS.audioDefaults),
        ...(patch?.audioDefaults || {}),
      },
    };
    delete merged._id;
    delete merged.__v;
    delete merged.createdAt;
    delete merged.updatedAt;

    return await Settings.findOneAndUpdate(
      { key: "global" },
      { $set: { ...merged, key: "global" } },
      { upsert: true, new: true }
    ).lean();
  },

  // ================= SONGS =================
  async getSongs(filter?: {
    mood?: string;
    status?: string;
    search?: string;
    sceneId?: string;
    playlistId?: string;
  }): Promise<any[]> {
    const db = await connectToDatabase();
    if (db) {
      const query: any = {};
      if (filter?.status && filter.status !== "all") {
        query.status = filter.status;
      } else if (!filter?.status) {
        query.status = "active";
      }
      if (filter?.mood && filter.mood !== "all") {
        query.moods = filter.mood;
      }
      if (filter?.sceneId && filter.sceneId !== "all") {
        query.sceneId = filter.sceneId;
      }
      if (filter?.playlistId) {
        query.playlistIds = filter.playlistId;
      }
      if (filter?.search) {
        const regex = new RegExp(
          filter.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
          "i"
        );
        query.$or = [{ title: regex }, { artist: regex }, { tags: regex }];
      }
      return await Song.find(query).sort({ order: 1, createdAt: -1 }).lean();
    }

    if (!canUseDemoFallback()) {
      throw new Error("MongoDB unavailable while reading songs.");
    }

    let results = [...INITIAL_SONGS];
    const targetStatus = filter?.status || "active";
    if (targetStatus !== "all") {
      results = results.filter((s) => s.status === targetStatus);
    }
    if (filter?.mood && filter.mood !== "all") {
      results = results.filter((s) => s.moods.includes(filter.mood!));
    }
    if (filter?.sceneId && filter.sceneId !== "all") {
      results = results.filter((s) => s.sceneId === filter.sceneId);
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      results = results.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.artist.toLowerCase().includes(q) ||
          s.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return results;
  },

  async getAllSongsAdmin(): Promise<any[]> {
    await requireDb();
    return await Song.find({}).sort({ createdAt: -1 }).lean();
  },

  async getSongById(id: string): Promise<any | null> {
    const db = await connectToDatabase();
    if (db) {
      return await Song.findById(id).lean();
    }
    if (!canUseDemoFallback()) {
      throw new Error("MongoDB unavailable while reading song.");
    }
    return INITIAL_SONGS.find((s) => s._id === id) || null;
  },

  async createSong(songData: any): Promise<any> {
    await requireDb();
    const newSong = await Song.create(songData);
    return newSong.toObject();
  },

  async updateSong(id: string, updateData: any): Promise<any> {
    await requireDb();
    return await Song.findByIdAndUpdate(id, updateData, { new: true }).lean();
  },

  async deleteSong(id: string): Promise<boolean> {
    await requireDb();
    const deleted = await Song.findByIdAndDelete(id);
    return !!deleted;
  },

  async bulkUpdateSongs(
    ids: string[],
    action: "activate" | "draft" | "archive" | "delete" | "assignMood",
    moodSlug?: string
  ) {
    await requireDb();
    if (action === "delete") {
      const res = await Song.deleteMany({ _id: { $in: ids } });
      return { modifiedCount: res.deletedCount || 0 };
    }
    if (action === "activate" || action === "draft" || action === "archive") {
      const status =
        action === "activate" ? "active" : action === "draft" ? "draft" : "archived";
      const res = await Song.updateMany({ _id: { $in: ids } }, { $set: { status } });
      return { modifiedCount: res.modifiedCount || 0 };
    }
    if (action === "assignMood" && moodSlug) {
      const res = await Song.updateMany(
        { _id: { $in: ids } },
        { $addToSet: { moods: moodSlug } }
      );
      return { modifiedCount: res.modifiedCount || 0 };
    }
    return { modifiedCount: 0 };
  },

  // ================= MOODS =================
  async getMoods(includeInactive = false): Promise<any[]> {
    const db = await connectToDatabase();
    if (db) {
      const query = includeInactive ? {} : { active: true };
      return await Mood.find(query).sort({ order: 1, name: 1 }).lean();
    }
    if (!canUseDemoFallback()) {
      throw new Error("MongoDB unavailable while reading moods.");
    }
    return includeInactive
      ? INITIAL_MOODS
      : INITIAL_MOODS.filter((m) => m.active);
  },

  async createMood(data: any): Promise<any> {
    await requireDb();
    const created = await Mood.create(data);
    return created.toObject();
  },

  async updateMood(id: string, data: any): Promise<any> {
    await requireDb();
    return await Mood.findByIdAndUpdate(id, data, { new: true }).lean();
  },

  async deleteMood(id: string): Promise<boolean> {
    await requireDb();
    const deleted = await Mood.findByIdAndDelete(id);
    return !!deleted;
  },

  // ================= PLAYLISTS =================
  async getPlaylists(publicOnly = true): Promise<any[]> {
    const db = await connectToDatabase();
    if (db) {
      const query = publicOnly ? { active: true, isPublic: true } : {};
      return await Playlist.find(query).sort({ order: 1, createdAt: -1 }).lean();
    }
    if (!canUseDemoFallback()) {
      throw new Error("MongoDB unavailable while reading playlists.");
    }
    return INITIAL_PLAYLISTS;
  },

  async createPlaylist(data: any): Promise<any> {
    await requireDb();
    const created = await Playlist.create(data);
    return created.toObject();
  },

  async updatePlaylist(id: string, data: any): Promise<any> {
    await requireDb();
    return await Playlist.findByIdAndUpdate(id, data, { new: true }).lean();
  },

  async deletePlaylist(id: string): Promise<boolean> {
    await requireDb();
    const deleted = await Playlist.findByIdAndDelete(id);
    return !!deleted;
  },

  // ================= SCENES =================
  async getScenes(includeInactive = false): Promise<any[]> {
    const db = await connectToDatabase();
    if (db) {
      const query = includeInactive ? {} : { active: true };
      return await Scene.find(query).sort({ order: 1, name: 1 }).lean();
    }
    if (!canUseDemoFallback()) {
      throw new Error("MongoDB unavailable while reading scenes.");
    }
    return includeInactive
      ? INITIAL_SCENES
      : INITIAL_SCENES.filter((s) => s.active);
  },

  async createScene(data: any): Promise<any> {
    await requireDb();
    const created = await Scene.create(data);
    return created.toObject();
  },

  async updateScene(id: string, data: any): Promise<any> {
    await requireDb();
    return await Scene.findByIdAndUpdate(id, data, { new: true }).lean();
  },

  async deleteScene(id: string): Promise<boolean> {
    await requireDb();
    const deleted = await Scene.findByIdAndDelete(id);
    return !!deleted;
  },

  // ================= SHAYARI =================
  async getShayari(moodSlug?: string, includeInactive = false): Promise<any[]> {
    const db = await connectToDatabase();
    if (db) {
      const query: any = includeInactive ? {} : { active: true };
      if (moodSlug && moodSlug !== "all") {
        query.moodSlug = moodSlug;
      }
      return await Shayari.find(query).sort({ isDaily: -1, order: 1, createdAt: -1 }).lean();
    }
    if (!canUseDemoFallback()) {
      throw new Error("MongoDB unavailable while reading shayari.");
    }

    let list = includeInactive
      ? INITIAL_SHAYARI
      : INITIAL_SHAYARI.filter((s) => s.active);
    if (moodSlug && moodSlug !== "all") {
      const filtered = list.filter((s) => s.moodSlug === moodSlug);
      if (filtered.length > 0) return filtered;
    }
    return list;
  },

  async getRandomShayari(moodSlug?: string): Promise<any> {
    const db = await connectToDatabase();
    if (db) {
      const today = new Date().toISOString().slice(0, 10);
      const scheduled = await Shayari.findOne({
        active: true,
        scheduledDate: today,
        ...(moodSlug && moodSlug !== "all" ? { moodSlug } : {}),
      }).lean();
      if (scheduled) return scheduled;
    }

    const list = await this.getShayari(moodSlug);
    if (!list || list.length === 0) {
      // Fallback to any active shayari if mood had none
      const allActive = await this.getShayari();
      if (allActive.length > 0) {
        return allActive[Math.floor(Math.random() * allActive.length)];
      }
      return {
        textHindi: "कुछ गाने कानों से होकर सीधे यादों तक जाते हैं।",
        poet: "— Chai Ki Tapri",
      };
    }
    return list[Math.floor(Math.random() * list.length)];
  },

  async createShayari(data: any): Promise<any> {
    await requireDb();
    const created = await Shayari.create(data);
    return created.toObject();
  },

  async updateShayari(id: string, data: any): Promise<any> {
    await requireDb();
    return await Shayari.findByIdAndUpdate(id, data, { new: true }).lean();
  },

  async deleteShayari(id: string): Promise<boolean> {
    await requireDb();
    const deleted = await Shayari.findByIdAndDelete(id);
    return !!deleted;
  },

  // ================= MEDIA ASSETS =================
  async getMediaAssets(category?: string) {
    await requireDb();
    const query = category && category !== "all" ? { category } : {};
    return await MediaAsset.find(query).sort({ createdAt: -1 }).lean();
  },

  async createMediaAsset(data: any) {
    await requireDb();
    const created = await MediaAsset.create(data);
    return created.toObject();
  },

  async deleteMediaAsset(id: string) {
    await requireDb();
    return await MediaAsset.findByIdAndDelete(id).lean();
  },

  // ================= FEEDBACK =================
  async createFeedback(data: any): Promise<any> {
    await requireDb();
    const created = await Feedback.create(data);
    return created.toObject();
  },

  async getFeedback(): Promise<any[]> {
    await requireDb();
    return await Feedback.find({}).sort({ createdAt: -1 }).lean();
  },

  async updateFeedback(id: string, data: any): Promise<any> {
    await requireDb();
    return await Feedback.findByIdAndUpdate(id, data, { new: true }).lean();
  },

  async deleteFeedback(id: string): Promise<boolean> {
    await requireDb();
    const deleted = await Feedback.findByIdAndDelete(id);
    return !!deleted;
  },

  // ================= SUGGESTIONS =================
  async createSuggestion(data: any): Promise<any> {
    await requireDb();
    const created = await SongSuggestion.create(data);
    return created.toObject();
  },

  async getSuggestions(): Promise<any[]> {
    await requireDb();
    return await SongSuggestion.find({}).sort({ createdAt: -1 }).lean();
  },

  async updateSuggestion(id: string, data: any): Promise<any> {
    await requireDb();
    return await SongSuggestion.findByIdAndUpdate(id, data, { new: true }).lean();
  },

  async deleteSuggestion(id: string): Promise<boolean> {
    await requireDb();
    const deleted = await SongSuggestion.findByIdAndDelete(id);
    return !!deleted;
  },

  // ================= STATS & HEALTH =================
  async getStats() {
    await requireDb();
    const [
      totalSongs,
      activeSongs,
      inactiveSongs,
      totalPlaylists,
      totalMoods,
      totalScenes,
      totalShayari,
      pendingSuggestions,
      unreadFeedback,
      recentlyAddedSongs,
      health,
    ] = await Promise.all([
      Song.countDocuments({}),
      Song.countDocuments({ status: "active" }),
      Song.countDocuments({ status: { $ne: "active" } }),
      Playlist.countDocuments({}),
      Mood.countDocuments({}),
      Scene.countDocuments({}),
      Shayari.countDocuments({}),
      SongSuggestion.countDocuments({ status: "pending" }),
      Feedback.countDocuments({ status: "unread" }),
      Song.find({}).sort({ createdAt: -1 }).limit(5).lean(),
      getDatabaseHealth(),
    ]);

    return {
      totalSongs,
      activeSongs,
      inactiveSongs,
      totalPlaylists,
      totalMoods,
      totalScenes,
      totalShayari,
      pendingSuggestions,
      unreadFeedback,
      recentlyAddedSongs,
      isDbConnected: health.connected,
    };
  },

  async getDetailedHealth() {
    const health = await getDatabaseHealth();
    if (!health.connected) {
      return {
        ...health,
        collections: null,
      };
    }

    const [
      songs,
      moods,
      scenes,
      playlists,
      shayaris,
      feedbacks,
      songSuggestions,
      adminUsers,
      mediaAssets,
      activityLogs,
      settings,
    ] = await Promise.all([
      Song.countDocuments({}),
      Mood.countDocuments({}),
      Scene.countDocuments({}),
      Playlist.countDocuments({}),
      Shayari.countDocuments({}),
      Feedback.countDocuments({}),
      SongSuggestion.countDocuments({}),
      AdminUser.countDocuments({}),
      MediaAsset.countDocuments({}),
      ActivityLog.countDocuments({}),
      Settings.countDocuments({}),
    ]);

    return {
      ...health,
      collections: {
        songs,
        moods,
        scenes,
        playlists,
        shayaris,
        feedbacks,
        songSuggestions,
        adminUsers,
        mediaAssets,
        activityLogs,
        settings,
      },
    };
  },
};
