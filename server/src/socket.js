import { Server } from "socket.io";
import jwt from "jsonwebtoken";

let io;
const online = new Map(); // userId -> Set(socketId)

const readCookie = (header = "", name) =>
  header.split(";").map((c) => c.trim().split("=")).find(([k]) => k === name)?.[1];

export function initSocket(server, origins) {
  io = new Server(server, { cors: { origin: origins, credentials: true } });

  io.use((socket, next) => {
    try {
      const token = readCookie(socket.handshake.headers.cookie, "token") || socket.handshake.auth?.token;
      socket.userId = jwt.verify(token, process.env.JWT_SECRET).id;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const id = socket.userId;
    socket.join(id);
    if (!online.has(id)) online.set(id, new Set());
    online.get(id).add(socket.id);
    io.emit("presence", [...online.keys()]);

    socket.on("typing", ({ to }) => to && io.to(to).emit("typing", { from: id }));

    socket.on("disconnect", () => {
      online.get(id)?.delete(socket.id);
      if (!online.get(id)?.size) online.delete(id);
      io.emit("presence", [...online.keys()]);
    });
  });
}

export const emitToUser = (userId, event, payload) => io?.to(String(userId)).emit(event, payload);
