import express from "express"
import * as itemController from "../controllers/itemController.js"
import { verifyToken } from "../middlewares/auth.js"

const router = express.Router()

router.post("/", verifyToken, itemController.createItem)
router.get("/", itemController.getItems)
router.get("/:itemId", itemController.getItemById)
router.put("/:itemId", verifyToken, itemController.updateItem)
router.delete("/:itemId", verifyToken, itemController.deleteItem)

export default router
