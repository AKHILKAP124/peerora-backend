import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import dotenv from "dotenv"
import passport from "passport"
import http from "http"
import { initializeSocket } from "./config/socket.js"
import connectDB from "./config/database.js"

import authRoutes from "./routes/authRoutes.js"
import profileRoutes from "./routes/profileRoutes.js"
import noteRoutes from "./routes/noteRoutes.js"
import itemRoutes from "./routes/itemRoutes.js"
import messageRoutes from "./routes/messageRoutes.js"
import notificationRoutes from "./routes/notificationRoutes.js"
import groupChatRoutes from "./routes/groupChatRoutes.js"
import connectionRequestRoutes from "./routes/connectionRequestRoutes.js"
import { upload } from "./config/multer.js"
import fs from "fs"

dotenv.config()

const app = express()

const httpServer = http.createServer(app)

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  }),
)
app.use(express.json())
app.use(cookieParser())
app.use(passport.initialize())

// Connect to MongoDB
connectDB()

// const io = initializeSocket(httpServer, process.env.FRONTEND_URL)
// app.locals.io = io

// Routes
app.use("/api/auth", authRoutes)
app.use("/api/profiles", profileRoutes)
app.use("/api/notes", noteRoutes)
app.use("/api/items", itemRoutes)
app.use("/api/messages", messageRoutes)
app.use("/api/notifications", notificationRoutes)
app.use("/api/group-chats", groupChatRoutes)
app.use("/api/connection-requests", connectionRequestRoutes)

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "Backend is running" })
})

app.post("/upload", upload.single("file"), (req, res) => {
  fs.unlinkSync(req.file.path); // Delete the file after upload
  res.status(200).json({ fileUrl: `/uploads/${req.file.filename}`, fileName: req.file.originalname, fileSize: req.file.size });
});

const PORT = process.env.PORT || 5000
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
