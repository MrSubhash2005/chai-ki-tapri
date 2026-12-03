import mongoose, { Schema, Document, Model } from "mongoose";

export interface IMediaAsset extends Document {
  filename: string;
  originalName: string;
  url: string;
  mimeType: string;
  size: number;
  category: "logo" | "artwork" | "scene" | "mood" | "playlist" | "general";
  storageProvider: "local" | "external";
  uploadedBy?: string;
  createdAt: Date;
}

const MediaAssetSchema: Schema = new Schema(
  {
    filename: { type: String, required: true, trim: true },
    originalName: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    category: {
      type: String,
      enum: ["logo", "artwork", "scene", "mood", "playlist", "general"],
      default: "general",
      index: true,
    },
    storageProvider: {
      type: String,
      enum: ["local", "external"],
      default: "local",
    },
    uploadedBy: { type: String },
  },
  { timestamps: true }
);

export const MediaAsset: Model<IMediaAsset> =
  mongoose.models.MediaAsset ||
  mongoose.model<IMediaAsset>("MediaAsset", MediaAssetSchema);
