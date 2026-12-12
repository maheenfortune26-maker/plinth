import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import routes from "./routes/index.js";
import { notFound, errorHandler } from "./middleware/error.js";

export const origins = () => (process.env.CLIENT_URL || "http://localhost:5173").split(",").map((s) => s.trim());

const app = express();
app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({ origin: origins(), credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use("/api/auth/login", rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, message: { message: "Too many attempts. Try again in a few minutes." } }));

app.get("/", (_req, res) => res.json({ name: "Plinth API", status: "ok" }));
app.use("/api", routes);
app.use(notFound);
app.use(errorHandler);

export default app;
