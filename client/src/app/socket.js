import { io } from "socket.io-client";
import { API_URL } from "../api/http";

let socket;
export const connectSocket = () => {
  if (!socket) socket = io(API_URL, { withCredentials: true, reconnectionAttempts: 2 });
  return socket;
};
export const disconnectSocket = () => { socket?.disconnect(); socket = null; };