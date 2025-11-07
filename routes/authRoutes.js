import express from "express"
import * as authController from "../controllers/authController.js"
import passport from "passport"

const router = express.Router()

router.post("/register", authController.register)
router.post("/login", authController.login)
router.get("/logout", authController.logout)
router.post("/refresh", authController.refreshToken)
router.post("/google", authController.googleLogin)

// router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }))

// router.get(
//   "/google/callback",
//   passport.authenticate("google", { failureRedirect: "/login" }),
//   authController.googleCallback,
// )

export default router
