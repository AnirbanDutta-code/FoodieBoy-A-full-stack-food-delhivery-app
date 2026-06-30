import { Router } from "express";
import { aiChat } from "../services/Ai.service.js";
import { verifyJwtToken } from "../middlewares/auth.middleware.js";

const router = Router();

// Protected route — user must be logged in so we know their userId
router.route("/chat").post(verifyJwtToken, aiChat);

export default router;