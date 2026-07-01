import { Router } from "express";
import { registerUser, loginUser, logoutUser, changePassword } from "../controllers/user.controller.js";
import { Upload } from "../middlewares/mutter.middleware.js";
import { verifyJwtToken } from "../middlewares/auth.middleware.js";

const router = Router()

//  ===== POST /users/register — register a new user with avatar upload =====
router.route("/register").post(
    Upload.fields([
        {
            name: "avatar",
            maxCount: 1
        },
        {
            name: "coverImage",
            maxCount: 1
        }
    ]),
    registerUser
)

//  ===== POST /users/login — authenticate user and return tokens =====
router.route("/login").post(loginUser)

//  ===== POST /users/logout — logout and clear auth cookies (auth required) =====
router.route("/logout").post(verifyJwtToken, logoutUser)

//  ===== POST /users/changePassword — change password (auth required) =====
router.route("/changePassword").post(verifyJwtToken, changePassword)
export default router
