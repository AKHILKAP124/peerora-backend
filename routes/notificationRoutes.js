import express from "express"
import * as notificationController from "../controllers/notificationController.js"
import { verifyToken } from "../middlewares/auth.js"

const router = express.Router()

router.get("/", verifyToken, notificationController.getNotifications)
router.patch("/:notificationId/read", verifyToken, notificationController.markAsRead)
router.patch("/mark-all-read", verifyToken, notificationController.markAllAsRead)
router.delete("/:notificationId", verifyToken, notificationController.deleteNotification)

export default router
