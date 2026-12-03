import mongoose from "mongoose";
import * as dotenv from "dotenv";
import readline from "readline";
dotenv.config({ path: ".env.local" });

import { AdminUser } from "../models/AdminUser";
import { hashPassword } from "../lib/auth/jwt";
import { isValidEmail, isValidUsername, validatePasswordStrength } from "../lib/validation/schemas";

function askQuestion(rl: readline.Interface, query: string): Promise<string> {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function createAdmin() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("❌ MONGODB_URI is not set in .env.local. Cannot create admin user without MongoDB.");
    process.exit(1);
  }

  let email = process.argv[2] || "";
  let password = process.argv[3] || "";
  let username = process.argv[4] || "";
  let name = process.argv[5] || "";

  if (!email || !password) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    if (!email) {
      email = (await askQuestion(rl, "Admin Email: ")).trim();
    }
    if (!username) {
      username = (await askQuestion(rl, "Admin Username (default from email): ")).trim();
    }
    if (!name) {
      name = (await askQuestion(rl, "Admin Display Name (default 'Tapri Admin'): ")).trim();
    }
    if (!password) {
      password = (await askQuestion(rl, "Admin Password (min 8 chars, upper+lower+number): ")).trim();
    }
    rl.close();
  }

  email = email.toLowerCase().trim();
  username = (username || email.split("@")[0]).toLowerCase().trim();
  name = name || "Tapri Admin";

  if (!isValidEmail(email)) {
    console.error("❌ Invalid email address format.");
    process.exit(1);
  }
  if (!isValidUsername(username)) {
    console.error("❌ Invalid username (3-32 chars, letters/numbers/._- only).");
    process.exit(1);
  }

  const pwCheck = validatePasswordStrength(password);
  if (!pwCheck.valid) {
    console.error(`❌ Weak password: ${pwCheck.error}`);
    process.exit(1);
  }

  console.log(`☕ Connecting to MongoDB to configure admin (${username} / ${email})...`);
  await mongoose.connect(uri);

  const passwordHash = await hashPassword(password);
  const existing = await AdminUser.findOne({ $or: [{ email }, { username }] });

  if (existing) {
    existing.email = email;
    existing.username = username;
    existing.name = name;
    existing.passwordHash = passwordHash;
    existing.role = "superadmin";
    existing.tokenVersion = (existing.tokenVersion || 0) + 1;
    existing.passwordChangedAt = new Date();
    await existing.save();
    console.log(`✅ Admin account updated and previous sessions invalidated for ${email}`);
  } else {
    await AdminUser.create({
      email,
      username,
      name,
      passwordHash,
      role: "superadmin",
      tokenVersion: 0,
    });
    console.log(`✅ Superadmin created successfully: ${username} (${email})`);
  }

  await mongoose.disconnect();
  process.exit(0);
}

createAdmin().catch((err) => {
  console.error("❌ Admin creation error:", err?.message || err);
  process.exit(1);
});
