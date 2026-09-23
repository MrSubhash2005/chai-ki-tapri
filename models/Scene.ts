import mongoose, { Schema, Document, Model } from "mongoose";

export interface IScene extends Document {
  name: string;
  slug: string;
  displayNameHindi: string;
  description: string;
  backgroundImage: string;
  lighting: {
    ambient: string;
    bulbColor: string;
    glowRadius: number;
    dimOpacity: number;
  };
  rain: {
    enabled: boolean;
    defaultIntensity: "off" | "light" | "medium" | "heavy";
  };
  steam: {
    enabled: boolean;
    density: number;
  };
  ambientSounds: {
    id: string;
    name: string;
    url: string;
    defaultVolume: number;
  }[];
  defaultMood: string;
  timeSlotSuggestion?: "morning" | "afternoon" | "evening" | "night" | "late-night";
  active: boolean;
  order: number;
}

const SceneSchema: Schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    displayNameHindi: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    backgroundImage: { type: String, required: true },
    lighting: {
      ambient: { type: String, default: "rgba(18, 10, 6, 0.4)" },
      bulbColor: { type: String, default: "#FFB03A" },
      glowRadius: { type: Number, default: 50 },
      dimOpacity: { type: Number, default: 0.35 },
    },
    rain: {
      enabled: { type: Boolean, default: false },
      defaultIntensity: {
        type: String,
        enum: ["off", "light", "medium", "heavy"],
        default: "off",
      },
    },
    steam: {
      enabled: { type: Boolean, default: true },
      density: { type: Number, default: 1 },
    },
    ambientSounds: [
      {
        id: String,
        name: String,
        url: String,
        defaultVolume: { type: Number, default: 0.3 },
      },
    ],
    defaultMood: { type: String, default: "all" },
    timeSlotSuggestion: {
      type: String,
      enum: ["morning", "afternoon", "evening", "night", "late-night"],
    },
    active: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Scene: Model<IScene> =
  mongoose.models.Scene || mongoose.model<IScene>("Scene", SceneSchema);
