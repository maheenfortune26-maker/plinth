import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { asyncHandler, AppError } from "../utils/asyncHandler.js";

export const protect = asyncHandler(async (req, _res, next) => {
  const token = req.cookies.token || req.headers.authorization?.replace("Bearer ", "");
  if (!token) throw new AppError("Please sign in to continue", 401);
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError("Your session has expired. Sign in again.", 401);
  }
  const user = await User.findById(decoded.id);
  if (!user) throw new AppError("Account not found", 401);
  if (user.banned) throw new AppError("This account has been suspended", 403);
  req.user = user;
  next();
});

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies.token;
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id);
    } catch {}
  }
  next();
});

export const requireRole = (...roles) => (req, _res, next) =>
  roles.includes(req.user?.role) ? next() : next(new AppError("You don't have access to this", 403));
