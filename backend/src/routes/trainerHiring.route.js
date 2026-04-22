import express from 'express';
import {
    requestHiring,
    getUserHirings,
    getHiringDetails,
    cancelHiring,
    getTrainerHiringRequests,
    acceptHiring,
    rejectHiring,
    getTrainerClients,
    createHiringPayment,
    verifyHiringPayment,
    getHiringPayments,
    generateHiringPayment,
    verifyPaymentCallback,
    checkTrainerEnrollment
} from '../controllers/trainerHiring.controller.js';
import { authMiddleware } from '../middlewares/auth.js';

const router = express.Router();

// ==================== USER HIRING ROUTES ====================

// Request to hire a trainer
router.post('/hiring/request', authMiddleware, requestHiring);

// Get user's active hirings
router.get('/hiring/my-hirings', authMiddleware, getUserHirings);

// Get specific hiring details
router.get('/hiring/:hiringId', authMiddleware, getHiringDetails);

// Check if user is enrolled with a trainer
router.get('/check-enrollment/:trainerId', authMiddleware, checkTrainerEnrollment);

// Cancel hiring request
router.put('/hiring/:hiringId/cancel', authMiddleware, cancelHiring);

// ==================== TRAINER HIRING MANAGEMENT ROUTES ====================

// Get pending hiring requests for trainer
router.get('/trainer/hiring-requests', authMiddleware, getTrainerHiringRequests);

// Accept hiring request
router.put('/trainer/hiring/:hiringId/accept', authMiddleware, acceptHiring);

// Reject hiring request
router.put('/trainer/hiring/:hiringId/reject', authMiddleware, rejectHiring);

// Get trainer's active clients
router.get('/trainer/clients', authMiddleware, getTrainerClients);

// ==================== PAYMENT ROUTES ====================

// Create hiring payment
router.post('/payment/create', authMiddleware, createHiringPayment);

// Generate payment form for eSewa (new endpoint)
router.post('/payment/generate', authMiddleware, generateHiringPayment);

// Verify hiring payment (no auth - callback from eSewa or user verification)
router.post('/payment/verify', verifyHiringPayment);

// Verify payment callback from eSewa
router.post('/payment/callback', verifyPaymentCallback);

// Get hiring payment details
router.get('/payment/:hiringId', authMiddleware, getHiringPayments);

export default router;
