const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const crypto = require("crypto");

function loadEnvFile() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) {
    return;
  }

  const contents = fs.readFileSync(envPath, "utf8");
  for (const line of contents.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const equalsIndex = trimmed.indexOf("=");
    if (equalsIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, equalsIndex).trim();
    let value = trimmed.slice(equalsIndex + 1).trim();
    value = value.replace(/^"|"$/g, "");
    value = value.replace(/^'|'$/g, "");

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const derived = await new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });

  return `scrypt:${salt.toString("base64url")}:${derived.toString("base64url")}`;
}

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      required: true,
      enum: ["guardian", "girl", "boy", "young_woman", "mentor", "admin"],
    },
    onboardingCompleted: { type: Boolean, default: false },
    profile: {
      age: { type: Number },
      language: { type: String },
      location: { type: String },
      goals: { type: String },
    },
    guardianConsent: {
      status: {
        type: String,
        enum: ["required", "pending", "granted", "denied"],
        default: "required",
      },
      timestamp: { type: Date },
    },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", userSchema);

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI in environment");
  }

  const email = "admin@safedaughter.org";
  const password = "1234567890";

  await mongoose.connect(uri);

  const passwordHash = await hashPassword(password);

  await User.updateOne(
    { email },
    {
      $set: {
        email,
        passwordHash,
        role: "admin",
        onboardingCompleted: true,
      },
      $setOnInsert: { guardianConsent: { status: "granted", timestamp: new Date() } },
    },
    { upsert: true }
  );

  await mongoose.disconnect();
  console.log("Admin user ready:", email);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
