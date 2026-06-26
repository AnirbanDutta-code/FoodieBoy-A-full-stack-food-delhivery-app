import { orderCreate, paymentVerify } from "../services/razorpay.service.js";
import { verifyJwtToken } from "../middlewares/auth.middleware.js";
import { Router } from "express";

const router = Router()

router.route("/createorder").post(verifyJwtToken, orderCreate)
router.route("/paymentverify").post(verifyJwtToken, paymentVerify)

export default router