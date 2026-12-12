import jwt from "jsonwebtoken";

const isProd = process.env.NODE_ENV === "production";

export const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES || "7d" });

export const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const sendAuth = (res, user, status = 200) => {
  res.cookie("token", signToken(user._id), cookieOptions);
  res.status(status).json({ user });
};

export const activationToken = (payload) =>
  jwt.sign(payload, process.env.ACTIVATION_SECRET, { expiresIn: "15m" });
