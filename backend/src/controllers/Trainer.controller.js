import { registerTrainerServie } from "../services/user.services.js";
import Trainer from "../models/TrainerModels.js";

export const registerTrainer = async (req, res) => {
    console.log("this is body", req.body);
    console.log("Ths si files", req.files);

    const { email, password, contact, username, specialization, type, latitude, longitude, radius } = req.body;


    try {
        const result = await registerTrainerServie(
            email, password, username, contact,
            specialization, type, latitude, longitude, radius,
            req.files
        );

        return res.status(result.status).json({
            message: result.message,
            data: result.data
        });

    } catch (err) {
        console.error("Something went wrong:", err);     
        return res.status(500).json({ message: err.message });
    }
};

/**
 * Update trainer's pricing for online and offline sessions
 * @route PUT /api/trainer/pricing
 * @param {number} onlinePrice - Price for online sessions
 * @param {number} offlinePrice - Price for offline sessions
 */
export const updateTrainerPricing = async (req, res) => {
    try {
        const userId = req.user.id;
        const { onlinePrice, offlinePrice } = req.body;

        // Validation
        if (onlinePrice === undefined || offlinePrice === undefined) {
            return res.status(400).json({
                message: "Both onlinePrice and offlinePrice are required."
            });
        }

        if (isNaN(onlinePrice) || isNaN(offlinePrice)) {
            return res.status(400).json({
                message: "Prices must be valid numbers."
            });
        }

        if (parseFloat(onlinePrice) < 0 || parseFloat(offlinePrice) < 0) {
            return res.status(400).json({
                message: "Prices cannot be negative."
            });
        }

        // Find trainer by userId
        const trainer = await Trainer.findOne({
            where: { userId }
        });

        if (!trainer) {
            return res.status(404).json({
                message: "Trainer profile not found."
            });
        }

        // Update pricing
        trainer.online_price = parseFloat(onlinePrice);
        trainer.offline_price = parseFloat(offlinePrice);
        await trainer.save();

        return res.status(200).json({
            message: "Pricing updated successfully.",
            data: {
                onlinePrice: trainer.online_price,
                offlinePrice: trainer.offline_price
            }
        });

    } catch (error) {
        console.error("Error updating trainer pricing:", error);
        return res.status(500).json({
            message: "Failed to update pricing.",
            error: error.message
        });
    }
};
