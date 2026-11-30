/**
 * Create the first admin. Public registration refuses role "admin" on purpose.
 *
 * From the backend folder:
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='at-least-8' npm run create:admin
 *
 * Or put ADMIN_EMAIL, ADMIN_PASSWORD and optional ADMIN_NAME in backend/.env
 */
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/user");

const run = async () => {
  const email = (process.env.ADMIN_EMAIL || "").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || "";
  const name = (process.env.ADMIN_NAME || "FasalVistaar Admin").trim();

  if (!email || !password) {
    console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters).");
    process.exit(1);
  }
  if (password.length < 8) {
    console.error("ADMIN_PASSWORD must contain at least 8 characters.");
    process.exit(1);
  }

  await connectDB();

  const existing = await User.findOne({ email });
  if (existing && existing.role !== "admin") {
    console.error(
      `Refusing to overwrite ${email} because that account is a ${existing.role}. Use a different ADMIN_EMAIL.`
    );
    await mongoose.disconnect();
    process.exit(1);
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.findOneAndUpdate(
    { email },
    { name, email, password: hashedPassword, role: "admin" },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log(`Admin ready: ${user.email} (${user.role})`);
  await mongoose.disconnect();
  process.exit(0);
};

run().catch(async (error) => {
  console.error(error.message || error);
  try {
    await mongoose.disconnect();
  } catch {
    /* already closed */
  }
  process.exit(1);
});