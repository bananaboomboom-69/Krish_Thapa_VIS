import express from 'express';
import {
    createOrder,
    getUserOrders,
    getOrder,
    getAllOrders,
    updateOrderStatus,
    cancelOrder,
    getOrderStats
} from '../controllers/order.controller.js';
import { authMiddleware } from '../middlewares/auth.js';

const router = express.Router();

// User routes
router.post('/create', authMiddleware, createOrder);
router.get('/my-orders', authMiddleware, getUserOrders);
router.get('/:orderId', authMiddleware, getOrder);
router.post('/:orderId/cancel', authMiddleware, cancelOrder);

// Admin routes
router.get('/', authMiddleware, getAllOrders);
router.patch('/:orderId/status', authMiddleware, updateOrderStatus);
router.get('/admin/stats', authMiddleware, getOrderStats);

export default router;
