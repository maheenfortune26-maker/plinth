import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.js";

await mongoose.connect(process.env.MONGO_URI);
const email = process.env.ADMIN_EMAIL;
const existing = await User.findOne({ email });
if (existing) {
  console.log(`Admin already exists: ${email}`);
} else {
  await User.create({ name: "Plinth Admin", email, password: process.env.ADMIN_PASSWORD, role: "admin", verified: true });
  console.log(`Admin created: ${email}`);
}
await mongoose.disconnect();
