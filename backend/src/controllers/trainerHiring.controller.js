import {
    requestHiringService,
    getUserHiringsService,
    getHiringDetailsService,
    cancelHiringService,
    getTrainerHiringRequestsService,
    acceptHiringService,
    rejectHiringService,
    getTrainerClientsService,
    createHiringPaymentService,
    verifyHiringPaymentService,
    getHiringPaymentsService
} from "../services/trainerHiring.service.js";
import {
    generateTrainerHiringPaymentService,
    verifyTrainerHiringPaymentService
} from "../services/trainerHiringPayment.service.js";
import TrainerHiring from "../models/trainerHiring.model.js";
import { Op } from "sequelize";

// ==================== USER HIRING CONTROLLERS ====================

// Request to hire a trainer
export const requestHiring = async (req, res) => {
    try {
        const { trainerId, hiringType, notes } = req.body;
        const userId = req.user.id;

        if (!trainerId || !hiringType) {
            return res.status(400).json({ message: "trainerId and hiringType are required" });
        }

        if (!['online', 'offline'].includes(hiringType)) {
            return res.status(400).json({ message: "hiringType must be 'online' or 'offline'" });
        }

        const result = await requestHiringService(userId, trainerId, hiringType, notes);

        res.status(201).json(result);
    } catch (err) {
        console.error("Error in requestHiring controller:", err);
        res.status(400).json({ message: err.message });
    }
};

// Get user's active hirings
export const getUserHirings = async (req, res) => {
    try {
        const userId = req.user.id;
        const hirings = await getUserHiringsService(userId);

        res.status(200).json({
            hirings,
            total: hirings.length
        });
    } catch (err) {
        console.error("Error in getUserHirings controller:", err);
        res.status(400).json({ message: err.message });
    }
};

// Get specific hiring details
export const getHiringDetails = async (req, res) => {
    try {
        const { hiringId } = req.params;
        const userId = req.user.id;

        const hiring = await getHiringDetailsService(hiringId, userId);

        res.status(200).json(hiring);
    } catch (err) {
        console.error("Error in getHiringDetails controller:", err);
        res.status(400).json({ message: err.message });
    }
};

// Cancel hiring request
export const cancelHiring = async (req, res) => {
    try {
        const { hiringId } = req.params;
        const userId = req.user.id;

        const result = await cancelHiringService(hiringId, userId);

        res.status(200).json(result);
    } catch (err) {
        console.error("Error in cancelHiring controller:", err);
        res.status(400).json({ message: err.message });
    }
};

// ==================== TRAINER HIRING MANAGEMENT CONTROLLERS ====================

// Get pending hiring requests for trainer
export const getTrainerHiringRequests = async (req, res) => {
    try {
        const trainerId = req.user.id;

        const hirings = await getTrainerHiringRequestsService(trainerId);

        res.status(200).json({
            hirings,
            total: hirings.length
        });
    } catch (err) {
        console.error("Error in getTrainerHiringRequests controller:", err);
        res.status(400).json({ message: err.message });
    }
};

// Accept hiring request
export const acceptHiring = async (req, res) => {
    try {
        const { hiringId } = req.params;
        const trainerId = req.user.id;

        const result = await acceptHiringService(hiringId, trainerId);

        res.status(200).json(result);
    } catch (err) {
        console.error("Error in acceptHiring controller:", err);
        res.status(400).json({ message: err.message });
    }
};

// Reject hiring request
export const rejectHiring = async (req, res) => {
    try {
        const { hiringId } = req.params;
        const { rejectionReason } = req.body;
        const trainerId = req.user.id;

        const result = await rejectHiringService(hiringId, trainerId, rejectionReason);

        res.status(200).json(result);
    } catch (err) {
        console.error("Error in rejectHiring controller:", err);
        res.status(400).json({ message: err.message });
    }
};

// Get trainer's active clients
export const getTrainerClients = async (req, res) => {
    try {
        const trainerId = req.user.id;

        const clients = await getTrainerClientsService(trainerId);

        res.status(200).json({
            clients,
            total: clients.length
        });
    } catch (err) {
        console.error("Error in getTrainerClients controller:", err);
        res.status(400).json({ message: err.message });
    }
};

// ==================== PAYMENT CONTROLLERS ====================

// Create hiring payment
export const createHiringPayment = async (req, res) => {
    try {
        const { hiringId, transactionId, amount, paymentDetails } = req.body;

        if (!hiringId || !transactionId || !amount) {
            return res.status(400).json({ message: "hiringId, transactionId, and amount are required" });
        }

        const payment = await createHiringPaymentService(hiringId, transactionId, amount, paymentDetails);

        res.status(201).json({
            message: "Payment recorded successfully",
            payment
        });
    } catch (err) {
        console.error("Error in createHiringPayment controller:", err);
        res.status(400).json({ message: err.message });
    }
};

// Verify hiring payment
export const verifyHiringPayment = async (req, res) => {
    try {
        console.log("Received request to verify payment with body:", req.body);
        const { uuid } = req.body;
        console.log("Verifying payment for UUID:", uuid);

        if (!uuid) {
            return res.status(400).json({ message: "transactionId is required" });
        }

        const payment = await verifyHiringPaymentService(uuid);

        res.status(200).json({
            message: "Payment verified successfully",
            payment
        });
    } catch (err) {
        console.error("Error in verifyHiringPayment controller:", err);
        res.status(400).json({ message: err.message });
    }
};

// Get hiring payment details
export const getHiringPayments = async (req, res) => {
    try {
        const { hiringId } = req.params;

        const payments = await getHiringPaymentsService(hiringId);

        res.status(200).json({
            payments,
            total: payments.length
        });
    } catch (err) {
        console.error("Error in getHiringPayments controller:", err);
        res.status(400).json({ message: err.message });
    }
};

// Generate payment form for online hiring
export const generateHiringPayment = async (req, res) => {
    try {
        const userId = req.user.id;
        const { hiringId, amount } = req.body;
        console.log("this is request body", req.body)

        if (!hiringId || !amount) {
            return res.status(400).json({ message: "hiringId and amount are required" });
        }

        const paymentData = await generateTrainerHiringPaymentService(userId, hiringId, amount);

        res.status(200).json({
            success: true,
            message: "Payment form generated",
            ...paymentData
        });
    } catch (err) {
        console.error("Error generating payment:", err);
        res.status(400).json({ message: err.message });
    }
};

// Verify payment from eSewa callback
export const verifyPaymentCallback = async (req, res) => {
    try {
        const { uuid } = req.body;

        if (!uuid) {
            return res.status(400).json({ message: "uuid is required" });
        }

        const result = await verifyTrainerHiringPaymentService(uuid);

        res.status(200).json(result);
    } catch (err) {
        console.error("Error verifying payment:", err);
        res.status(400).json({ message: err.message });
    }
};

// Check if user is already enrolled with a trainer
export const checkTrainerEnrollment = async (req, res) => {
    try {
        const userId = req.user.id;
        const { trainerId } = req.params;

        if (!trainerId) {
            return res.status(400).json({ message: "trainerId is required" });
        }

        // Check if there's an active hiring or client enrollment
        const hasHiring = await TrainerHiring.findOne({
            where: {
                userId,
                trainerId,
                status: { [Op.in]: ['accepted', 'active', 'completed'] }
            }
        });

        res.status(200).json({
            enrolled: !!hasHiring,
            message: hasHiring ? "User is already enrolled with this trainer" : "User can hire this trainer"
        });
    } catch (err) {
        console.error("Error checking enrollment:", err);
        res.status(400).json({ message: err.message });
    }
};
