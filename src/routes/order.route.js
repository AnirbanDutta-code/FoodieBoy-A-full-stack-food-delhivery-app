import { Router } from "express";
import { orderFood, getOrders, listOrders, updateOrderStatus } from "../controllers/order.controller.js";
import { verifyJwtToken } from "../middlewares/auth.middleware.js";

const router = Router()
//  ===== POST /order/orderItem — place a new order (auth required) =====
router.route("/orderItem").post(verifyJwtToken, orderFood)

//  ===== GET /order/getorders — restaurent owner fetches their incoming orders =====
router.route("/getorders").get(verifyJwtToken, getOrders)

//  ===== GET /order/listorders — user fetches their own order history =====
router.route("/listorders").get(verifyJwtToken, listOrders)

//  ===== POST /order/updatestatus — restaurent owner updates order status =====
router.route("/updatestatus").post(verifyJwtToken, updateOrderStatus)
export default router
