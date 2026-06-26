import { Router } from "express"
import { addReview } from "../controllers/review.controller.js";
import { verifyJwtToken } from "../middlewares/auth.middleware.js";

const router = Router()

router.route("/Reviewfood").post(verifyJwtToken, addReview)
export default router
