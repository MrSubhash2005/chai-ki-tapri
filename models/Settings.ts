import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISettings extends Document {
  key: string;
  siteName: string;
  tagline: string;
  welcomeMessage: string;
  branding: {
    logoUrl: string;
    mobileLogoUrl: string;
    faviconUrl: string;
    footerLogoUrl: string;
    footerText: string;
    primaryColor: string;
    secondaryColor: string;
    backgroundArtworkUrl: string;
  };
  seo: {
    title: string;
    description: string;
    ogImageUrl: string;
  };
  developer: {
    name: string;
    role: string;
    bio: string;
    avatarUrl: string;
    github: string;
    linkedin: string;
    email: string;
    portfolio: string;
  };
  socialLinks: {
    instagram: string;
    youtube: string;
    twitter: string;
    spotify: string;
    contactEmail: string;
    contactPhone: string;
  };
  general: {
    maintenanceMode: boolean;
    maintenanceMessage: string;
    featuredTitle: string;
    showFeaturedPlaylist: boolean;
    defaultScene: string;
    defaultMood: string;
  };
  audioDefaults: {
    musicVolume: number;
    ambientVolume: number;
    autoPlayPrompt: boolean;
  };
}

const SettingsSchema: Schema = new Schema(
  {
    key: { type: String, default: "global", unique: true },
    siteName: { type: String, default: "CHAI KI TAPRI" },
    tagline: { type: String, default: "Ek chai. Ek gaana. Aur thoda sa sukoon." },
    welcomeMessage: { type: String, default: "Chai garam hai bhai ☕" },
    branding: {
      logoUrl: { type: String, default: "/branding/tapri-logo.png" },
      mobileLogoUrl: { type: String, default: "/branding/tapri-logo.png" },
      faviconUrl: { type: String, default: "/favicon.ico" },
      footerLogoUrl: { type: String, default: "/branding/tapri-logo.png" },
      footerText: {
        type: String,
        default: "CHAI KI TAPRI • Ek chai. Ek gaana. Aur thoda sa sukoon.",
      },
      primaryColor: { type: String, default: "#F59E0B" },
      secondaryColor: { type: String, default: "#C68B59" },
      backgroundArtworkUrl: { type: String, default: "/scenes/main-tapri.jpg" },
    },
    seo: {
      title: {
        type: String,
        default: "CHAI KI TAPRI ☕ | Ek chai. Ek gaana. Aur thoda sa sukoon.",
      },
      description: {
        type: String,
        default:
          "An immersive Indian digital chai-stall music experience. Listen to handpicked retro, romantic, and sukoon tracks amidst steaming chai, warm glowing bulb, falling rain, and vintage radio.",
      },
      ogImageUrl: { type: String, default: "/scenes/main-tapri.jpg" },
    },
    developer: {
      name: { type: String, default: "Subhash Mourya" },
      role: {
        type: String,
        default: "Software Architect & Tapri Enthusiast",
      },
      bio: {
        type: String,
        default:
          "Crafting digital spaces that evoke nostalgia, culture, and human connection. Built with love for cutting chai, retro melodies, and late-night coding sukoon.",
      },
      avatarUrl: { type: String, default: "/branding/tapri-icon.png" },
      github: { type: String, default: "https://github.com/MrSubhash2005" },
      linkedin: { type: String, default: "https://www.linkedin.com/in/subhashm2005/" },
      email: { type: String, default: "contact@chaikitapri.in" },
      portfolio: { type: String, default: "https://chaikitapri.in" },
    },
    socialLinks: {
      instagram: { type: String, default: "" },
      youtube: { type: String, default: "" },
      twitter: { type: String, default: "" },
      spotify: { type: String, default: "" },
      contactEmail: { type: String, default: "contact@chaikitapri.in" },
      contactPhone: { type: String, default: "" },
    },
    general: {
      maintenanceMode: { type: Boolean, default: false },
      maintenanceMessage: {
        type: String,
        default: "टपरी पर अभी चाय उबल रही है, थोड़ी देर में मिलते हैं ☕",
      },
      featuredTitle: { type: String, default: "Tapri Specials" },
      showFeaturedPlaylist: { type: Boolean, default: true },
      defaultScene: { type: String, default: "main-tapri" },
      defaultMood: { type: String, default: "all" },
    },
    audioDefaults: {
      musicVolume: { type: Number, default: 80 },
      ambientVolume: { type: Number, default: 40 },
      autoPlayPrompt: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export const Settings: Model<ISettings> =
  mongoose.models.Settings ||
  mongoose.model<ISettings>("Settings", SettingsSchema);
