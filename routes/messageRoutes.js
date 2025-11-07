import express from "express"
import * as messageController from "../controllers/messageController.js"
import { verifyToken } from "../middlewares/auth.js"

const router = express.Router()

router.post("/", verifyToken, messageController.sendMessage)
router.get("/", verifyToken, messageController.getMessages)
router.get("/conversations", verifyToken, messageController.getConversations)
router.patch("/:messageId/read", verifyToken, messageController.markAsRead)
router.post("/group/send", verifyToken, messageController.sendGroupMessage)
router.get("/group/messages", verifyToken, messageController.getGroupMessages)

export default router
