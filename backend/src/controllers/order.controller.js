import {
    createOrderService,
    getUserOrdersService,
    getOrderByIdService,
    getAllOrdersService,
    updateOrderStatusService,
    cancelOrderService,
    getOrderStatsService
} from '../services/order.service.js';

// Create new order
export const createOrder = async (req, res) => {
    try {
        console.log("This is request.body",req.body)
        const { items, totalAmount, latitude, longitude, deliveryAddress, contactNumber } = req.body;
        const userId = req.user?.id; // From auth middleware

        if (!userId) {
            return res.status(401).json({ message: 'User not authenticated' });
        }

        if (!items || items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        if (!latitude || !longitude || !deliveryAddress || !contactNumber) {
            return res.status(400).json({ message: 'Delivery details are required' });
        }

        const result = await createOrderService(userId, items, totalAmount, latitude, longitude, deliveryAddress, contactNumber);

        return res.status(201).json(result);
    } catch (error) {
        console.error('Create order error:', error);
        return res.status(500).json({ message: error.message || 'Failed to create order' });
    }
};

// Get user's orders
export const getUserOrders = async (req, res) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ message: 'User not authenticated' });
        }

        const result = await getUserOrdersService(userId);

        return res.status(200).json(result);
    } catch (error) {
        console.error('Get user orders error:', error);
        return res.status(500).json({ message: error.message || 'Failed to fetch orders' });
    }
};

// Get single order
export const getOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ message: 'User not authenticated' });
        }

        const result = await getOrderByIdService(orderId);

        // Check if order belongs to user (unless admin)
        if (result.data.userId !== userId && req.user?.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to view this order' });
        }

        return res.status(200).json(result);
    } catch (error) {
        console.error('Get order error:', error);
        return res.status(500).json({ message: error.message || 'Failed to fetch order' });
    }
};

// Get all orders (admin only)
export const getAllOrders = async (req, res) => {
    try {
        if (req.user?.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
        }

        const { status, limit = 20, page = 1 } = req.query;
        const offset = (page - 1) * limit;

        const result = await getAllOrdersService(status, limit, offset);

        return res.status(200).json(result);
    } catch (error) {
        console.error('Get all orders error:', error);
        return res.status(500).json({ message: error.message || 'Failed to fetch orders' });
    }
};

// Update order status (admin only)
export const updateOrderStatus = async (req, res) => {
    try {
        if (req.user?.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
        }

        const { orderId } = req.params;
        const { status, adminNotes } = req.body;

        if (!status) {
            return res.status(400).json({ message: 'Status is required' });
        }

        const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'completed', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const result = await updateOrderStatusService(orderId, status, adminNotes);

        return res.status(200).json(result);
    } catch (error) {
        console.error('Update order status error:', error);
        return res.status(500).json({ message: error.message || 'Failed to update order' });
    }
};

// Cancel order
export const cancelOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { reason } = req.body;
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ message: 'User not authenticated' });
        }

        const order = await getOrderByIdService(orderId);

        // Check if order belongs to user (unless admin)
        if (order.data.userId !== userId && req.user?.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to cancel this order' });
        }

        const result = await cancelOrderService(orderId, reason);

        return res.status(200).json(result);
    } catch (error) {
        console.error('Cancel order error:', error);
        return res.status(500).json({ message: error.message || 'Failed to cancel order' });
    }
};

// Get order statistics (admin only)
export const getOrderStats = async (req, res) => {
    try {
        if (req.user?.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
        }

        const result = await getOrderStatsService();

        return res.status(200).json(result);
    } catch (error) {
        console.error('Get order stats error:', error);
        return res.status(500).json({ message: error.message || 'Failed to fetch statistics' });
    }
};
