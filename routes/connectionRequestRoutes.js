import express from "express"
import * as connectionRequestController from "../controllers/connectionRequestController.js"
import { verifyToken } from "../middlewares/auth.js"

const router = express.Router()

router.post("/", verifyToken, connectionRequestController.sendConnectionRequest)
router.get("/pending", verifyToken, connectionRequestController.getPendingRequests)
router.get("/sent", verifyToken, connectionRequestController.getSentRequests)
router.patch("/:requestId/accept", verifyToken, connectionRequestController.acceptConnectionRequest)
router.patch("/:requestId/reject", verifyToken, connectionRequestController.rejectConnectionRequest)
router.delete("/:requestId", verifyToken, connectionRequestController.cancelConnectionRequest)

export default router
