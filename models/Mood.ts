import mongoose, { Schema, Document, Model } from "mongoose";

export interface IMood extends Document {
  name: string;
  slug: string;
  displayNameHindi: string;
  description: string;
  icon?: string;
  order: number;
  active: boolean;
  isDefault: boolean;
}

const MoodSchema: Schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    displayNameHindi: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    icon: { type: String, default: "Music" },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true, index: true },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Mood: Model<IMood> =
  mongoose.models.Mood || mongoose.model<IMood>("Mood", MoodSchema);
