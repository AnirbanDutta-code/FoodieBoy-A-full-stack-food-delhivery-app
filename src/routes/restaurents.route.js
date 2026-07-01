import { Router } from "express";
import {
  registerAsRestaurent,
  getAllRestaurent,
  getNearbyRestaurents,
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

router.route("/getAllRestaurent").get(getAllRestaurent);

// GET /restaurent/getNearby?lat=22.57&lng=88.36&radius=5000
router.route("/getNearby").get(getNearbyRestaurents);

router.route("/getFoods").get(verifyJwtToken, getAllFood);
export default router;
