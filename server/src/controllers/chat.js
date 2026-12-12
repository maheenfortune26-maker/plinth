import User from "../models/User.js";
import Shop from "../models/Shop.js";
import { Conversation, Message } from "../models/Chat.js";
import { asyncHandler, AppError } from "../utils/asyncHandler.js";
import { emitToUser } from "../socket.js";

export const startConversation = asyncHandler(async (req, res) => {
  const shop = await Shop.findById(req.body.shopId);
  if (!shop) throw new AppError("Shop not found", 404);
  if (String(shop.owner) === String(req.user._id)) throw new AppError("You can't message your own shop");
  let convo = await Conversation.findOne({ members: { $all: [req.user._id, shop.owner] } });
  if (!convo) convo = await Conversation.create({ members: [req.user._id, shop.owner] });
  res.json({ conversation: convo });
});

export const myConversations = asyncHandler(async (req, res) => {
  const list = await Conversation.find({ members: req.user._id }).populate("members", "name avatar role").sort("-updatedAt");
  const withMeta = await Promise.all(
    list.map(async (c) => {
      const other = c.members.find((m) => String(m._id) !== String(req.user._id));
      const shop = other?.role === "seller" ? await Shop.findOne({ owner: other._id }).select("name avatar") : null;
      const unread = await Message.countDocuments({ conversation: c._id, sender: { $ne: req.user._id }, seen: false });
      return { _id: c._id, lastMessage: c.lastMessage, lastSender: c.lastSender, updatedAt: c.updatedAt, unread, other: { _id: other?._id, name: shop?.name || other?.name, avatar: shop?.avatar?.url || other?.avatar?.url } };
    })
  );
  res.json({ conversations: withMeta });
});

export const getMessages = asyncHandler(async (req, res) => {
  const convo = await Conversation.findOne({ _id: req.params.id, members: req.user._id });
  if (!convo) throw new AppError("Conversation not found", 404);
  await Message.updateMany({ conversation: convo._id, sender: { $ne: req.user._id }, seen: false }, { seen: true });
  res.json({ messages: await Message.find({ conversation: convo._id }).sort("createdAt").limit(300) });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const { conversationId, text } = req.body;
  if (!text?.trim()) throw new AppError("Write a message first");
  const convo = await Conversation.findOne({ _id: conversationId, members: req.user._id });
  if (!convo) throw new AppError("Conversation not found", 404);
  const message = await Message.create({ conversation: convo._id, sender: req.user._id, text: text.trim() });
  convo.lastMessage = message.text.slice(0, 80);
  convo.lastSender = req.user._id;
  await convo.save();
  const receiver = convo.members.find((m) => String(m) !== String(req.user._id));
  emitToUser(receiver, "message:new", message);
  res.status(201).json({ message });
});
