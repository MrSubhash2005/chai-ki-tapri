import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPlaylist extends Document {
  name: string;
  slug: string;
  displayNameHindi: string;
  description: string;
  coverImage?: string;
  songIds: string[];
  order: number;
  active: boolean;
  isPublic: boolean;
  featured: boolean;
}

const PlaylistSchema: Schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    displayNameHindi: { type: String, default: "" },
    description: { type: String, default: "" },
    coverImage: { type: String, default: "/scenes/main-tapri.jpg" },
    songIds: [{ type: String }],
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true, index: true },
    isPublic: { type: Boolean, default: true, index: true },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Playlist: Model<IPlaylist> =
  mongoose.models.Playlist || mongoose.model<IPlaylist>("Playlist", PlaylistSchema);
