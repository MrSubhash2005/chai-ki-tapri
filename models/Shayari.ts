import mongoose, { Schema, Document, Model } from "mongoose";

export interface IShayari extends Document {
  textHindi: string;
  textEnglish?: string;
  poet: string;
  moodSlug?: string;
  isDaily: boolean;
  scheduledDate?: string;
  isAiGenerated: boolean;
  active: boolean;
  order: number;
}

const ShayariSchema: Schema = new Schema(
  {
    textHindi: { type: String, required: true, trim: true },
    textEnglish: { type: String, default: "" },
    poet: { type: String, default: "— Chai Ki Tapri", trim: true },
    moodSlug: { type: String, default: "all", index: true },
    isDaily: { type: Boolean, default: false },
    scheduledDate: { type: String, default: "", index: true },
    isAiGenerated: { type: Boolean, default: false },
    active: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Shayari: Model<IShayari> =
  mongoose.models.Shayari || mongoose.model<IShayari>("Shayari", ShayariSchema);
