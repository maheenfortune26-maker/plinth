import "dotenv/config";
import http from "http";
import app, { origins } from "./app.js";
import connectDB from "./config/db.js";
import { initSocket } from "./socket.js";

const port = process.env.PORT || 5000;

await connectDB();
const server = http.createServer(app);
initSocket(server, origins());
server.listen(port, () => console.log(`API listening on ${port}`));
