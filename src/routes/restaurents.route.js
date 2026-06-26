import { Router } from "express";
import {
  registerAsRestaurent,
  getAllRestaurent,
} from "../controllers/restaurents.controller.js";
import { addFoodItem, getAllFood } from "../controllers/foodItems.controller.js";
import { Upload } from "../middlewares/mutter.middleware.js";
import { verifyJwtToken } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/register").post(
  Upload.fields([
    {
      name: "image",
      maxCount: 1,
    },
  ]),
  verifyJwtToken,
  registerAsRestaurent
);
router.route("/addFoodItem").post(
  Upload.fields([
    {
      name: "foodImage",
      maxCount: 1,
    },
  ]),
  verifyJwtToken,
  addFoodItem
);

router.route("/getAllRestaurent").get(getAllRestaurent)

router.route("/getFoods").get(verifyJwtToken, getAllFood);
export default router;
