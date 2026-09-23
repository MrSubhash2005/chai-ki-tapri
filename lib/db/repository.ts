import { connectToDatabase } from "./connection";
import { Song, ISong } from "@/models/Song";
import { Mood, IMood } from "@/models/Mood";
import { Scene, IScene } from "@/models/Scene";
import { Shayari, IShayari } from "@/models/Shayari";
import { Feedback, IFeedback } from "@/models/Feedback";
import { SongSuggestion, ISongSuggestion } from "@/models/SongSuggestion";
import {
  INITIAL_SONGS,
  INITIAL_MOODS,
  INITIAL_SCENES,
  INITIAL_SHAYARI,
  MockSong,
  MockMood,
  MockScene,
  MockShayari,
} from "./mockData";

// In-memory fallback stores
let inMemorySongs: MockSong[] = [...INITIAL_SONGS];
let inMemoryMoods: MockMood[] = [...INITIAL_MOODS];
let inMemoryScenes: MockScene[] = [...INITIAL_SCENES];
let inMemoryShayari: MockShayari[] = [...INITIAL_SHAYARI];
let inMemoryFeedback: any[] = [];
let inMemorySuggestions: any[] = [];

export const TapriRepository = {
  // ================= SONGS =================
  async getSongs(filter?: {
    mood?: string;
    status?: string;
    search?: string;
    sceneId?: string;
  }): Promise<any[]> {
    const db = await connectToDatabase();
    if (db) {
      try {
        const query: any = {};
        if (filter?.status) {
          query.status = filter.status;
        } else {
          query.status = "active";
        }
        if (filter?.mood && filter.mood !== "all") {
          query.moods = filter.mood;
        }
        if (filter?.sceneId) {
          query.sceneId = filter.sceneId;
        }
        if (filter?.search) {
          const regex = new RegExp(filter.search, "i");
          query.$or = [{ title: regex }, { artist: regex }, { tags: regex }];
        }
        return await Song.find(query).sort({ order: 1, createdAt: -1 }).lean();
      } catch (e) {
        console.error("MongoDB query error in getSongs, falling back to memory:", e);
      }
    }

    // In-memory filter
    let results = inMemorySongs;
    const targetStatus = filter?.status || "active";
    results = results.filter((s) => s.status === targetStatus);

    if (filter?.mood && filter.mood !== "all") {
      results = results.filter((s) => s.moods.includes(filter.mood!));
    }
    if (filter?.sceneId) {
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
    const db = await connectToDatabase();
    if (db) {
      try {
        return await Song.find({}).sort({ createdAt: -1 }).lean();
      } catch (e) {
        console.error("MongoDB query error in getAllSongsAdmin:", e);
      }
    }
    return inMemorySongs;
  },

  async getSongById(id: string): Promise<any | null> {
    const db = await connectToDatabase();
    if (db) {
      try {
        return await Song.findById(id).lean();
      } catch (e) {
        // Fall through
      }
    }
    return inMemorySongs.find((s) => s._id === id) || null;
  },

  async createSong(songData: any): Promise<any> {
    const db = await connectToDatabase();
    if (db) {
      try {
        const newSong = await Song.create(songData);
        return newSong.toObject();
      } catch (e) {
        console.error("MongoDB error creating song, storing in memory:", e);
      }
    }

    const created: MockSong = {
      _id: `song-${Date.now()}`,
      title: songData.title || "Untitled",
      artist: songData.artist || "Unknown Artist",
      album: songData.album || "",
      language: songData.language || "Hindi",
      year: songData.year || new Date().getFullYear(),
      era: songData.era || "90s",
      duration: songData.duration || 0,
      sourceType: songData.sourceType || "youtube",
      sourceUrl: songData.sourceUrl || "",
      sourceId: songData.sourceId || "",
      thumbnailUrl: songData.thumbnailUrl || "/scenes/main-tapri.jpg",
      artworkUrl: songData.artworkUrl,
      moods: songData.moods || ["all"],
      sceneId: songData.sceneId || "scene-main-tapri",
      playlistIds: songData.playlistIds || [],
      tags: songData.tags || [],
      energy: songData.energy || "low",
      status: songData.status || "active",
      featured: songData.featured ?? false,
      order: songData.order ?? inMemorySongs.length + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    inMemorySongs.unshift(created);
    return created;
  },

  async updateSong(id: string, updateData: any): Promise<any> {
    const db = await connectToDatabase();
    if (db) {
      try {
        return await Song.findByIdAndUpdate(id, updateData, { new: true }).lean();
      } catch (e) {
        console.error("MongoDB error updating song:", e);
      }
    }

    const idx = inMemorySongs.findIndex((s) => s._id === id);
    if (idx !== -1) {
      inMemorySongs[idx] = {
        ...inMemorySongs[idx],
        ...updateData,
        updatedAt: new Date().toISOString(),
      };
      return inMemorySongs[idx];
    }
    return null;
  },

  async deleteSong(id: string): Promise<boolean> {
    const db = await connectToDatabase();
    if (db) {
      try {
        await Song.findByIdAndDelete(id);
        return true;
      } catch (e) {
        console.error("MongoDB error deleting song:", e);
      }
    }

    const beforeLen = inMemorySongs.length;
    inMemorySongs = inMemorySongs.filter((s) => s._id !== id);
    return inMemorySongs.length < beforeLen;
  },

  // ================= MOODS =================
  async getMoods(): Promise<any[]> {
    const db = await connectToDatabase();
    if (db) {
      try {
        return await Mood.find({ active: true }).sort({ order: 1 }).lean();
      } catch (e) {
        // Fallback
      }
    }
    return inMemoryMoods.filter((m) => m.active);
  },

  // ================= SCENES =================
  async getScenes(): Promise<any[]> {
    const db = await connectToDatabase();
    if (db) {
      try {
        return await Scene.find({ active: true }).sort({ order: 1 }).lean();
      } catch (e) {
        // Fallback
      }
    }
    return inMemoryScenes.filter((s) => s.active);
  },

  // ================= SHAYARI =================
  async getShayari(moodSlug?: string): Promise<any[]> {
    const db = await connectToDatabase();
    if (db) {
      try {
        const query: any = { active: true };
        if (moodSlug && moodSlug !== "all") {
          query.moodSlug = moodSlug;
        }
        return await Shayari.find(query).lean();
      } catch (e) {
        // Fallback
      }
    }

    if (moodSlug && moodSlug !== "all") {
      const filtered = inMemoryShayari.filter((s) => s.active && s.moodSlug === moodSlug);
      if (filtered.length > 0) return filtered;
    }
    return inMemoryShayari.filter((s) => s.active);
  },

  async getRandomShayari(moodSlug?: string): Promise<any> {
    const list = await this.getShayari(moodSlug);
    if (!list || list.length === 0) {
      return {
        textHindi: "कुछ गाने कानों से होकर सीधे यादों तक जाते हैं।",
        poet: "— Chai Ki Tapri",
      };
    }
    const idx = Math.floor(Math.random() * list.length);
    return list[idx];
  },

  // ================= FEEDBACK =================
  async createFeedback(data: any): Promise<any> {
    const db = await connectToDatabase();
    if (db) {
      try {
        return await Feedback.create(data);
      } catch (e) {
        // Fallback
      }
    }
    const feedbackItem = {
      _id: `fb-${Date.now()}`,
      ...data,
      status: "unread",
      createdAt: new Date(),
    };
    inMemoryFeedback.unshift(feedbackItem);
    return feedbackItem;
  },

  async getFeedback(): Promise<any[]> {
    const db = await connectToDatabase();
    if (db) {
      try {
        return await Feedback.find({}).sort({ createdAt: -1 }).lean();
      } catch (e) {
        // Fallback
      }
    }
    return inMemoryFeedback;
  },

  // ================= SUGGESTIONS =================
  async createSuggestion(data: any): Promise<any> {
    const db = await connectToDatabase();
    if (db) {
      try {
        return await SongSuggestion.create(data);
      } catch (e) {
        // Fallback
      }
    }
    const suggestionItem = {
      _id: `sug-${Date.now()}`,
      ...data,
      status: "pending",
      createdAt: new Date(),
    };
    inMemorySuggestions.unshift(suggestionItem);
    return suggestionItem;
  },

  async getSuggestions(): Promise<any[]> {
    const db = await connectToDatabase();
    if (db) {
      try {
        return await SongSuggestion.find({}).sort({ createdAt: -1 }).lean();
      } catch (e) {
        // Fallback
      }
    }
    return inMemorySuggestions;
  },

  // ================= STATS =================
  async getStats() {
    const songs = await this.getAllSongsAdmin();
    const moods = await this.getMoods();
    const suggestions = await this.getSuggestions();
    const feedback = await this.getFeedback();

    return {
      totalSongs: songs.length,
      activeSongs: songs.filter((s) => s.status === "active").length,
      totalMoods: moods.length,
      pendingSuggestions: suggestions.filter((s) => s.status === "pending").length,
      totalFeedback: feedback.length,
      isDbConnected: !!(await connectToDatabase()),
    };
  },
};
