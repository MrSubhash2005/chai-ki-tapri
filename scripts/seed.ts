import mongoose from "mongoose";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { Song } from "../models/Song";
import { Mood } from "../models/Mood";
import { Scene } from "../models/Scene";
import { Shayari } from "../models/Shayari";
import { INITIAL_SONGS, INITIAL_MOODS, INITIAL_SCENES, INITIAL_SHAYARI } from "../lib/db/mockData";

async function seedDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("❌ MONGODB_URI is not set in .env.local. Please configure your MongoDB Atlas URI first.");
    process.exit(1);
  }

  console.log("☕ Connecting to MongoDB Atlas...");
  await mongoose.connect(uri);
  console.log("✅ Connected! Seeding Chai Ki Tapri data...");

  // Seed Moods
  console.log("🌱 Seeding Moods...");
  for (const m of INITIAL_MOODS) {
    const { _id, ...rest } = m;
    await Mood.findOneAndUpdate({ slug: m.slug }, rest, { upsert: true, new: true });
  }

  // Seed Scenes
  console.log("🌱 Seeding Scenes...");
  for (const sc of INITIAL_SCENES) {
    const { _id, ...rest } = sc;
    await Scene.findOneAndUpdate({ slug: sc.slug }, rest, { upsert: true, new: true });
  }

  // Seed Shayari
  console.log("🌱 Seeding Shayari...");
  await Shayari.deleteMany({});
  for (const sh of INITIAL_SHAYARI) {
    const { _id, ...rest } = sh;
    await Shayari.create(rest);
  }

  // Seed Songs
  console.log("🌱 Seeding Songs...");
  for (const s of INITIAL_SONGS) {
    const { _id, ...rest } = s;
    await Song.findOneAndUpdate({ sourceId: s.sourceId }, rest, { upsert: true, new: true });
  }

  console.log("🎉 Seeding complete! Chai Ki Tapri is ready with authentic songs, moods, scenes, and shayari.");
  await mongoose.disconnect();
  process.exit(0);
}

seedDatabase().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
