import express from "express"
import * as groupChatController from "../controllers/groupChatController.js"
import { verifyToken } from "../middlewares/auth.js"

const router = express.Router()

router.post("/", verifyToken, groupChatController.createGroupChat)
router.get("/", verifyToken, groupChatController.getGroupChats)
router.get("/:groupId", verifyToken, groupChatController.getGroupChatById)
router.patch("/:groupId", verifyToken, groupChatController.updateGroupChat)
router.delete("/:groupId", verifyToken, groupChatController.deleteGroupChat)
router.post("/:groupId/members", verifyToken, groupChatController.addMembersToGroup)
router.delete("/:groupId/members/:memberId", verifyToken, groupChatController.removeMemberFromGroup)

export default router
