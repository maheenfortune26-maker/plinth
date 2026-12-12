import "dotenv/config";
import mongoose from "mongoose";
import app from "../src/app.js";

let connecting;
const connect = () => (connecting ??= mongoose.connect(process.env.MONGO_URI));

export default async function handler(req, res) {
  await connect();
  return app(req, res);
}