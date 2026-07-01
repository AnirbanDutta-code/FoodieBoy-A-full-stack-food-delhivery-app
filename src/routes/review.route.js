import { Router } from "express"
import { addReview } from "../controllers/review.controller.js";
import { verifyJwtToken } from "../middlewares/auth.middleware.js";

const router = Router()

//  ===== POST /review/Reviewfood \u2014 add a review for a food item (auth required) =====
router.route("/Reviewfood").post(verifyJwtToken, addReview)
export default router
