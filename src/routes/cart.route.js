import { addToCart } from "../controllers/cart.controller.js";
import { verifyJwtToken } from "../middlewares/auth.middleware.js";
import { Router } from "express";

const router = Router();

//  ===== POST /cart/addtocart — add item to cart (auth required) =====
router.route("/addtocart").post(verifyJwtToken, addToCart)

export default router
