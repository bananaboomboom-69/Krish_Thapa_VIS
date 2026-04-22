
import express from "express";
import { registerTrainer, updateTrainerPricing } from "../controllers/Trainer.controller.js";
import { upload } from "../middlewares/multler.config.js";
import { authMiddleware } from "../middlewares/auth.js";


const router = express.Router();


router.post(
    "/register",
    upload.array("certificate", 5),

    registerTrainer

);

/**
 * Update trainer pricing
 * @route PUT /api/trainer/pricing
 */
router.put(
    "/pricing",
    authMiddleware,
    updateTrainerPricing
);


export default router;
