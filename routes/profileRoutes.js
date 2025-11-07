import express from "express"
import * as profileController from "../controllers/profileController.js"
import { verifyToken } from "../middlewares/auth.js"

const router = express.Router()

router.get("/me", verifyToken, profileController.getProfile)
router.put("/me", verifyToken, profileController.updateProfile)
router.delete("/me", verifyToken, profileController.deleteProfile)
router.get("/:userId", profileController.getPublicProfile)

export default router
