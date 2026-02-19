import express from "express";
import { createServer } from "http";
import cors from "cors";
import mongoose from "mongoose";
import { setupSocket } from "./socket.js";
const app = express();
app.use(cors());
app.use(express.json());
const httpServer = createServer(app);
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/edubattle";
async function main() {
    await mongoose.connect(MONGO_URI);
    setupSocket(httpServer);
    const PORT = process.env.PORT || 3001;
    httpServer.listen(PORT, () => {
        console.log(`EduBattle server running on http://localhost:${PORT}`);
    });
}
main().catch((err) => {
    console.error(err);
    process.exit(1);
});
