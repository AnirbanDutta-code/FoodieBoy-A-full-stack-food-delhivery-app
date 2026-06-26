import { Router } from "express";
import { getFoodList, listFoods } from "../controllers/foodItems.controller.js";
import { verifyJwtToken } from "../middlewares/auth.middleware.js";


const router = Router()

router.route("/getAllFood").get(getFoodList)
router.route("/listfoods").post(listFoods)

export default router
