import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISettings extends Document {
  siteName: string;
  tagline: string;
  welcomeMessage: string;
  developer: {
    name: string;
    bio: string;
    github: string;
    linkedin: string;
    email: string;
    portfolio: string;
  };
  audioDefaults: {
    musicVolume: number;
    ambientVolume: number;
    autoPlayPrompt: boolean;
  };
}

const SettingsSchema: Schema = new Schema(
  {
    siteName: { type: String, default: "CHAI KI TAPRI" },
    tagline: { type: String, default: "Ek chai. Ek gaana. Aur thoda sa sukoon." },
    welcomeMessage: { type: String, default: "Chai garam hai bhai ☕" },
    developer: {
      name: { type: String, default: "Aman Sharma" },
      bio: {
        type: String,
        default:
          "Full-Stack Engineer & Tapri Enthusiast crafting immersive nostalgic web experiences.",
      },
      github: { type: String, default: "https://github.com/developer" },
      linkedin: { type: String, default: "https://linkedin.com/in/developer" },
      email: { type: String, default: "contact@chaikitapri.in" },
      portfolio: { type: String, default: "https://chaikitapri.in" },
    },
    audioDefaults: {
      musicVolume: { type: Number, default: 0.8 },
      ambientVolume: { type: Number, default: 0.35 },
      autoPlayPrompt: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export const Settings: Model<ISettings> =
  mongoose.models.Settings ||
  mongoose.model<ISettings>("Settings", SettingsSchema);
