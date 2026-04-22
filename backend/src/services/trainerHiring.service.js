import TrainerHiring from "../models/trainerHiring.model.js";
import HiringPayment from "../models/hiringPayment.model.js";
import Trainer from "../models/TrainerModels.js";
import user from "../models/usersModels.js";
import { Op } from "sequelize";
import ClientEnrollment from "../models/clientEnrollment.model.js";

// ==================== USER HIRING SERVICES ====================

// Request to hire a trainer
export const requestHiringService = async (userId, trainerId, hiringType, notes = "") => {
    try {
        // Verify trainer exists
        const trainer = await Trainer.findByPk(trainerId, {
            include: {
                model: user,
                attributes: ['id', 'username', 'email']
            }
        });

        if (!trainer) {
            throw new Error("Trainer not found");
        }

        // Check if already hired
        const existingHiring = await TrainerHiring.findOne({
            where: {
                userId,
                trainerId,
                status: { [Op.in]: ['pending', 'accepted'] }
            }
        });

        if (existingHiring) {
            throw new Error("You already have an active hiring request with this trainer");
        }

        // Get price based on type
        const price = hiringType === 'online' ? trainer.online_price : trainer.offline_price;
        
        if (!price) {
            throw new Error(`Trainer does not offer ${hiringType} training`);
        }

        // For offline, automatically accept (if location matches)
        // For online, require payment
        const initialStatus = hiringType === 'offline' ? 'accepted' : 'pending';

        const hiring = await TrainerHiring.create({
            userId,
            trainerId,
            hiringType,
            price,
            status: initialStatus,
            paymentStatus: hiringType === 'offline' ? 'paid' : 'unpaid',
            notes
        });


const clientEnrollment = await ClientEnrollment.create({
    userId: userId,
    trainerId: trainerId,
    status: 'pending',
    acceptedAt: new Date()
});
console.log(" Client enrollment created:", clientEnrollment.id);


        return {
            hiring,
            message: hiringType === 'offline' ? 
                "Hired successfully! Check your messages with the trainer." :
                "Hire request created. Please complete payment to activate."
        };
    } catch (err) {
        console.error("Error requesting hiring:", err);
        throw err;
    }
};

// Get user's active hirings
export const getUserHiringsService = async (userId) => {
    try {
        const hirings = await TrainerHiring.findAll({
            where: { userId },
            include: [
                {
                    model: Trainer,
                    as: 'trainer',
                    include: {
                        model: user,
                        attributes: ['id', 'username', 'email', 'contact']
                    },
                    attributes: ['id', 'specialization', 'type', 'online_price', 'offline_price']
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        return hirings;
    } catch (err) {
        console.error("Error fetching user hirings:", err);
        throw err;
    }
};

// Get specific hiring details
export const getHiringDetailsService = async (hiringId, userId) => {
    try {
        const hiring = await TrainerHiring.findOne({
            where: { id: hiringId, userId },
            include: [
                {
                    model: Trainer,
                    as: 'trainer',
                    include: {
                        model: user,
                        attributes: ['id', 'username', 'email', 'contact']
                    }
                },
                {
                    model: HiringPayment,
                    as: 'payments'
                }
            ]
        });

        if (!hiring) {
            throw new Error("Hiring record not found");
        }

        return hiring;
    } catch (err) {
        console.error("Error fetching hiring details:", err);
        throw err;
    }
};

// Cancel hiring request
export const cancelHiringService = async (hiringId, userId) => {
    try {
        const hiring = await TrainerHiring.findOne({
            where: { id: hiringId, userId }
        });

        if (!hiring) {
            throw new Error("Hiring record not found");
        }

        if (hiring.status === 'completed' || hiring.status === 'cancelled') {
            throw new Error(`Cannot cancel a ${hiring.status} hiring`);
        }

        // Update status
        hiring.status = 'cancelled';
        await hiring.save();

        return { message: "Hiring cancelled successfully" };
    } catch (err) {
        console.error("Error cancelling hiring:", err);
        throw err;
    }
};

// ==================== TRAINER HIRING MANAGEMENT SERVICES ====================

// Get pending hiring requests for trainer
export const getTrainerHiringRequestsService = async (trainerId) => {
    try {
        const hirings = await TrainerHiring.findAll({
            where: {
                trainerId,
                status: 'pending'
            },
            include: {
                model: user,
                as: 'user',
                attributes: ['id', 'username', 'email', 'contact']
            },
            order: [['createdAt', 'DESC']]
        });

        return hirings;
    } catch (err) {
        console.error("Error fetching hiring requests:", err);
        throw err;
    }
};

// Accept hiring request
export const acceptHiringService = async (hiringId, trainerId) => {
    try {
        const hiring = await TrainerHiring.findOne({
            where: { id: hiringId, trainerId }
        });

        if (!hiring) {
            throw new Error("Hiring record not found");
        }

        // Only accept if payment is completed for online hiring
        if (hiring.hiringType === 'online' && hiring.paymentStatus !== 'paid') {
            throw new Error("Cannot accept hiring until payment is verified");
        }

        hiring.status = 'accepted';
        await hiring.save();

        return { message: "Hiring request accepted" };
    } catch (err) {
        console.error("Error accepting hiring:", err);
        throw err;
    }
};

// Reject hiring request
export const rejectHiringService = async (hiringId, trainerId, rejectionReason = "") => {
    try {
        const hiring = await TrainerHiring.findOne({
            where: { id: hiringId, trainerId }
        });

        if (!hiring) {
            throw new Error("Hiring record not found");
        }

        hiring.status = 'rejected';
        hiring.rejectionReason = rejectionReason;
        await hiring.save();

        return { message: "Hiring request rejected" };
    } catch (err) {
        console.error("Error rejecting hiring:", err);
        throw err;
    }
};

// Get trainer's active clients
export const getTrainerClientsService = async (trainerId) => {
    try {
        const hirings = await TrainerHiring.findAll({
            where: {
                trainerId,
                status: 'accepted'
            },
            include: {
                model: user,
                as: 'user',
                attributes: ['id', 'username', 'email', 'contact']
            }
        });

        return hirings;
    } catch (err) {
        console.error("Error fetching trainer clients:", err);
        throw err;
    }
};

// ==================== PAYMENT SERVICES ====================

// Create hiring payment record
export const createHiringPaymentService = async (hiringId, transactionId, amount, paymentDetails = {}) => {
    try {
        const hiring = await TrainerHiring.findByPk(hiringId);

        if (!hiring) {
            throw new Error("Hiring record not found");
        }

        // Create payment record
        const payment = await HiringPayment.create({
            hiringId,
            userId: hiring.userId,
            trainerId: hiring.trainerId,
            amount,
            transactionId,
            paymentStatus: 'completed',
            paymentDetails,
            paidAt: new Date(),
            verifiedAt: new Date()
        });

        // Update hiring payment status
        hiring.paymentStatus = 'paid';
        hiring.paymentId = transactionId;
        await hiring.save();

        return payment;
    } catch (err) {
        console.error("Error creating hiring payment:", err);
        throw err;
    }
};

// Verify payment and complete hiring if needed
export const verifyHiringPaymentService = async (dataParam) => {
    try {
        // The dataParam is the entire base64 encoded response from eSewa
        // Decode base64 directly (don't split)
        let decoded;
        try {
            decoded = Buffer.from(dataParam, 'base64').toString('utf-8');
        } catch (e) {
            // If that fails, try splitting on = (for query string format)
            decoded = Buffer.from(dataParam.split('=')[1], 'base64').toString('utf-8');
        }

        const parsed = JSON.parse(decoded);

        console.log("this is decoded", decoded);

        const transactionUuid = parsed.transaction_uuid; // ✅ renamed

        // Find payment
        const payment = await HiringPayment.findOne({
            where: { transactionId: transactionUuid }
        });

        if (!payment) {
            throw new Error("Payment not found");
        }

        if (payment.paymentStatus !== 'pending') {
            return payment;
        }

        // Update payment
        payment.paymentStatus = 'completed';
        payment.verifiedAt = new Date();
        payment.paymentDetails = parsed; // optional but useful
        await payment.save();

        // Update hiring
        const hiring = await TrainerHiring.findByPk(payment.hiringId);

        if (hiring) {
            hiring.paymentStatus = 'paid';
            hiring.paymentId = transactionUuid;

            if (hiring.hiringType === 'online' && hiring.status === 'pending') {
                hiring.status = 'accepted';
            }

            await hiring.save();

            // Create client enrollment relationship
            try {
                const clientEnrollment = await ClientEnrollment.create({
                    userId: payment.userId,
                    trainerId: payment.trainerId,
                    status: 'accepted',
                    acceptedAt: new Date()
                });
                console.log("✅ Client enrollment created:", clientEnrollment.id);
            } catch (enrollErr) {
                console.error("❌ Error creating client enrollment:", enrollErr.message);
                // Don't throw - payment is still valid even if enrollment fails
            }
        }

        return payment;

    } catch (err) {
        console.error("Error verifying hiring payment:", err);
        throw err;
    }
};

// Get hiring payment details
export const getHiringPaymentsService = async (hiringId) => {
    try {
        const payments = await HiringPayment.findAll({
            where: { hiringId },
            order: [['createdAt', 'DESC']]
        });

        return payments;
    } catch (err) {
        console.error("Error fetching hiring payments:", err);
        throw err;
    }
};
