import mongoose from "mongoose";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { AdminUser } from "../models/AdminUser";
import { hashPassword } from "../lib/auth/jwt";

async function createAdmin() {
  const email = process.argv[2] || process.env.ADMIN_EMAIL || "admin@chaikitapri.in";
  const password = process.argv[3] || process.env.ADMIN_PASSWORD || "Tapri@2026";
  const name = process.argv[4] || "Tapri Admin";

  console.log(`☕ Setting up Admin for: ${email}`);

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log("ℹ️ MONGODB_URI is not set. In local demo mode, you can log in with:");
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
    console.log("   (A default mock admin session is active for development testing)");
    process.exit(0);
  }

  await mongoose.connect(uri);
  const existing = await AdminUser.findOne({ email });

  const passwordHash = await hashPassword(password);
  if (existing) {
    existing.passwordHash = passwordHash;
    existing.name = name;
    await existing.save();
    console.log(`✅ Admin password updated successfully for ${email}`);
  } else {
    await AdminUser.create({
      email,
      name,
      passwordHash,
      role: "superadmin",
    });
    console.log(`✅ Superadmin created successfully for ${email}`);
  }

  await mongoose.disconnect();
  process.exit(0);
}

createAdmin().catch((err) => {
  console.error("❌ Admin creation error:", err);
  process.exit(1);
});
