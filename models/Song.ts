import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISong extends Document {
  title: string;
  artist: string;
  album?: string;
  language: string;
  year?: number;
  era?: string;
  duration?: number;
  sourceType: "youtube" | "spotify" | "audio";
  sourceUrl: string;
  sourceId: string;
  thumbnailUrl?: string;
  artworkUrl?: string;
  moods: string[];
  sceneId: string;
  playlistIds: string[];
  tags: string[];
  energy?: "low" | "medium" | "high";
  shayariId?: string;
  aiAnalysis?: {
    confidence?: number;
    recommendedScene?: string;
    summary?: string;
  };
  status: "active" | "draft" | "archived";
  featured: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const SongSchema: Schema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    artist: { type: String, required: true, trim: true },
    album: { type: String, trim: true },
    language: { type: String, default: "Hindi" },
    year: { type: Number },
    era: { type: String, default: "90s" },
    duration: { type: Number, default: 0 },
    sourceType: {
      type: String,
      enum: ["youtube", "spotify", "audio"],
      default: "youtube",
    },
    sourceUrl: { type: String, required: true, trim: true },
    sourceId: { type: String, required: true, trim: true },
    thumbnailUrl: { type: String },
    artworkUrl: { type: String },
    moods: [{ type: String, index: true }],
    sceneId: { type: String, default: "main-tapri", index: true },
    playlistIds: [{ type: String }],
    tags: [{ type: String }],
    energy: { type: String, enum: ["low", "medium", "high"], default: "low" },
    shayariId: { type: String },
    aiAnalysis: {
      confidence: Number,
      recommendedScene: String,
      summary: String,
    },
    status: {
      type: String,
      enum: ["active", "draft", "archived"],
      default: "active",
      index: true,
    },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Compound index for mood filtering and active songs
SongSchema.index({ status: 1, moods: 1, order: 1 });
SongSchema.index({ status: 1, sceneId: 1 });

export const Song: Model<ISong> =
  mongoose.models.Song || mongoose.model<ISong>("Song", SongSchema);
