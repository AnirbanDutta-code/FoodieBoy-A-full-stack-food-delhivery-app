import { Router } from "express";
import { registerUser, loginUser, logoutUser, changePassword } from "../controllers/user.controller.js";
import { Upload } from "../middlewares/mutter.middleware.js";
import { verifyJwtToken } from "../middlewares/auth.middleware.js";

const router = Router()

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

router.route("/login").post(loginUser)
router.route("/logout").post(verifyJwtToken, logoutUser)
router.route("/changePassword").post(verifyJwtToken, changePassword)
export default router
