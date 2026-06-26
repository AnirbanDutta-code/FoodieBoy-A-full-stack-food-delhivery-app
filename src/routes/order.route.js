import { Router } from "express";
import { orderFood, getOrders, listOrders, updateOrderStatus } from "../controllers/order.controller.js";
import { verifyJwtToken } from "../middlewares/auth.middleware.js";

const router = Router()
router.route("/orderItem").post(verifyJwtToken, orderFood)
router.route("/getorders").get(verifyJwtToken, getOrders)
router.route("/listorders").get(verifyJwtToken, listOrders)
router.route("/updatestatus").post(verifyJwtToken, updateOrderStatus)
export default router
