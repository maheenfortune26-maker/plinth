import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Shop from "../models/Shop.js";
import { asyncHandler, AppError } from "../utils/asyncHandler.js";
import { sendAuth, activationToken, cookieOptions } from "../utils/token.js";
import { sendMail, mailEnabled } from "../utils/mailer.js";
import { uploadBuffer, removeImage } from "../utils/upload.js";

const clientUrl = () => process.env.CLIENT_URL.split(",")[0].trim();

async function sendActivation(user) {
  const token = activationToken({ id: user._id });
  const link = `${clientUrl()}/activate/${token}`;
  await sendMail({
    to: user.email,
    subject: "Confirm your Plinth account",
    html: `<p>Hi ${user.name},</p><p>Confirm your email to start using Plinth. The link works for 15 minutes.</p><p><a href="${link}">Confirm my email</a></p>`,
  });
}

async function createAccount({ body, file, role }) {
  const { name, email, password } = body;
  if (await User.findOne({ email: email?.toLowerCase() })) throw new AppError("An account with this email already exists", 409);
  const avatar = file ? await uploadBuffer(file.buffer, "plinth/avatars") : undefined;
  try {
    return await User.create({ name, email, password, role, avatar, phone: body.phone, verified: !mailEnabled() });
  } catch (e) {
    if (avatar) await removeImage(avatar.public_id);
    throw e;
  }
}

export const register = asyncHandler(async (req, res) => {
  const user = await createAccount({ body: req.body, file: req.file, role: "buyer" });
  if (mailEnabled()) {
    await sendActivation(user);
    return res.status(201).json({ message: "Check your inbox to confirm your email." });
  }
  sendAuth(res, user, 201);
});

export const registerSeller = asyncHandler(async (req, res) => {
  const { shopName, address, zip, phone } = req.body;
  if (!shopName) throw new AppError("Shop name is required");
  if (await Shop.findOne({ name: shopName })) throw new AppError("That shop name is taken", 409);
  const user = await createAccount({ body: req.body, file: req.file, role: "seller" });
  try {
    await Shop.create({ owner: user._id, name: shopName, address, zip, phone, avatar: user.avatar });
  } catch (e) {
    await User.findByIdAndDelete(user._id);
    throw e;
  }
  if (mailEnabled()) {
    await sendActivation(user);
    return res.status(201).json({ message: "Check your inbox to confirm your email." });
  }
  sendAuth(res, user, 201);
});

export const activate = asyncHandler(async (req, res) => {
  let decoded;
  try {
    decoded = jwt.verify(req.params.token, process.env.ACTIVATION_SECRET);
  } catch {
    throw new AppError("This link has expired or is invalid. Register again to get a new one.", 400);
  }
  const user = await User.findById(decoded.id);
  if (!user) throw new AppError("Account not found", 404);
  user.verified = true;
  await user.save();
  sendAuth(res, user);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError("Enter your email and password");
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.matchPassword(password))) throw new AppError("Email or password is incorrect", 401);
  if (!user.verified) throw new AppError("Confirm your email before signing in", 403);
  if (user.banned) throw new AppError("This account has been suspended", 403);
  sendAuth(res, user);
});

export const logout = (_req, res) => {
  res.cookie("token", "", { ...cookieOptions, maxAge: 0 });
  res.json({ message: "Signed out" });
};

export const me = asyncHandler(async (req, res) => {
  const shop = req.user.role === "seller" ? await Shop.findOne({ owner: req.user._id }) : null;
  res.json({ user: req.user, shop });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.matchPassword(req.body.currentPassword || ""))) throw new AppError("Current password is incorrect", 401);
  const { name, email, phone } = req.body;
  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (email && email.toLowerCase() !== user.email) {
    if (await User.findOne({ email: email.toLowerCase() })) throw new AppError("That email is already in use", 409);
    user.email = email;
  }
  if (req.file) {
    await removeImage(user.avatar?.public_id);
    user.avatar = await uploadBuffer(req.file.buffer, "plinth/avatars");
  }
  await user.save();
  res.json({ user });
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");
  const { oldPassword, newPassword } = req.body;
  if (!(await user.matchPassword(oldPassword || ""))) throw new AppError("Current password is incorrect", 401);
  user.password = newPassword;
  await user.save();
  res.json({ message: "Password updated" });
});

export const addAddress = asyncHandler(async (req, res) => {
  const { country, city, line1, zip, label } = req.body;
  if (!country || !city || !line1 || !zip) throw new AppError("Fill in every address field");
  req.user.addresses.push({ country, city, line1, zip, label });
  await req.user.save();
  res.status(201).json({ user: req.user });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  req.user.addresses.pull(req.params.id);
  await req.user.save();
  res.json({ user: req.user });
});
