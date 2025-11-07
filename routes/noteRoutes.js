import express from "express"
import * as noteController from "../controllers/noteController.js"
import { verifyToken, optionalAuth } from "../middlewares/auth.js"
import { upload } from "../config/multer.js"

const router = express.Router()

router.post("/",verifyToken, noteController.createNote)
router.get("/", optionalAuth, noteController.getNotes)
router.get("/all", noteController.getAllNotes)
router.get("/:noteId", optionalAuth, noteController.getNoteById)
router.put("/:noteId", verifyToken, noteController.updateNote)
router.delete("/:noteId", verifyToken, noteController.deleteNote)

router.post("/:noteId/reviews", verifyToken, noteController.createReview)
router.get("/:noteId/reviews", noteController.getReviews)
router.delete("/reviews/:reviewId", verifyToken, noteController.deleteReview)

export default router