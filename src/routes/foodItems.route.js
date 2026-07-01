import { Router } from "express";
import { getFoodList, listFoods } from "../controllers/foodItems.controller.js";
import { verifyJwtToken } from "../middlewares/auth.middleware.js";


const router = Router()

//  ===== GET /foods/getAllFood?id=:restaurentId — get food list for a restaurent =====
router.route("/getAllFood").get(getFoodList)

//  ===== POST /foods/listfoods — get foods sorted by price or date =====
router.route("/listfoods").post(listFoods)

export default router
