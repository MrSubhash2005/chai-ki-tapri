import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISongSuggestion extends Document {
  url: string;
  songName?: string;
  mood?: string;
  message?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: Date;
}

const SongSuggestionSchema: Schema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    songName: { type: String, trim: true },
    mood: { type: String, trim: true },
    message: { type: String, trim: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
  },
  { timestamps: true }
);

export const SongSuggestion: Model<ISongSuggestion> =
  mongoose.models.SongSuggestion ||
  mongoose.model<ISongSuggestion>("SongSuggestion", SongSuggestionSchema);
