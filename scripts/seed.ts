import mongoose from "mongoose";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { Song } from "../models/Song";
import { Mood } from "../models/Mood";
import { Scene } from "../models/Scene";
import { Shayari } from "../models/Shayari";
import { Playlist } from "../models/Playlist";
import { Settings } from "../models/Settings";
import {
  INITIAL_SONGS,
  INITIAL_MOODS,
  INITIAL_SCENES,
  INITIAL_SHAYARI,
  INITIAL_PLAYLISTS,
  DEFAULT_PUBLIC_SETTINGS,
} from "../lib/db/mockData";

async function seedDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("❌ MONGODB_URI is not set in .env.local. Please configure your MongoDB Atlas URI first.");
    process.exit(1);
  }

  console.log("☕ Connecting to MongoDB...");
  await mongoose.connect(uri);
  console.log("✅ Connected! Seeding Chai Ki Tapri data...");

  console.log("🌱 Seeding Moods...");
  for (const m of INITIAL_MOODS) {
    const { _id, ...rest } = m;
    await Mood.findOneAndUpdate({ slug: m.slug }, { $setOnInsert: rest }, { upsert: true, new: true });
  }

  console.log("🌱 Seeding 8 Scenes...");
  for (const sc of INITIAL_SCENES) {
    const { _id, ...rest } = sc;
    await Scene.findOneAndUpdate({ slug: sc.slug }, { $setOnInsert: rest }, { upsert: true, new: true });
  }

  console.log("🌱 Seeding Shayari...");
  const shayariCount = await Shayari.countDocuments({});
  if (shayariCount === 0) {
    for (const sh of INITIAL_SHAYARI) {
      const { _id, ...rest } = sh;
      await Shayari.create(rest);
    }
  }

  console.log("🌱 Seeding Songs...");
  for (const s of INITIAL_SONGS) {
    const { _id, createdAt, updatedAt, ...rest } = s;
    await Song.findOneAndUpdate({ sourceId: s.sourceId }, { $setOnInsert: rest }, { upsert: true, new: true });
  }

  console.log("🌱 Seeding Playlists...");
  const allSongs = await Song.find({}).lean();
  for (const pl of INITIAL_PLAYLISTS) {
    let matchedSongIds: string[] = [];
    if (pl.slug === "all-tapri-songs") {
      matchedSongIds = allSongs.slice(0, 6).map((s) => s._id.toString());
    } else if (pl.slug === "baarish-cutting-chai") {
      matchedSongIds = allSongs.filter((s) => s.moods?.includes("baarish")).map((s) => s._id.toString());
    } else if (pl.slug === "2-am-sukoon") {
      matchedSongIds = allSongs.filter((s) => s.moods?.includes("2-am")).map((s) => s._id.toString());
    } else if (pl.slug === "90s-yaadein") {
      matchedSongIds = allSongs.filter((s) => s.moods?.includes("90s")).map((s) => s._id.toString());
    }
    await Playlist.findOneAndUpdate(
      { slug: pl.slug },
      { $setOnInsert: { ...pl, songIds: matchedSongIds } },
      { upsert: true, new: true }
    );
  }

  console.log("🌱 Ensuring Default Branding & Settings...");
  await Settings.findOneAndUpdate(
    { key: "global" },
    { $setOnInsert: DEFAULT_PUBLIC_SETTINGS },
    { upsert: true, new: true }
  );

  console.log("🎉 Seeding complete! All collections ready.");
  await mongoose.disconnect();
  process.exit(0);
}

seedDatabase().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
