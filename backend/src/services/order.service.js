import Order from '../models/order.model.js';
import OrderItem from '../models/orderItem.model.js';
import Delivery from '../models/delivery.model.js';
import user from '../models/usersModels.js';
import { sequelize } from '../config/db.js';
import crypto from 'crypto';

// Generate unique order number
const generateOrderNumber = () => {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `ORD-${timestamp}-${random}`;
};

// Create new order
export const createOrderService = async (userId, cartItems, totalAmount, latitude, longitude, placeName, contactNumber) => {
    try {
        // Create order
        const order = await Order.create({
            userId,
            orderNumber: generateOrderNumber(),
            totalAmount,
            latitude,
            longitude,
            placeName,
            contactNumber,
            status: 'pending'
        });
        
        

        // Create order items
        const orderItems = cartItems.map(item => ({
            orderId: order.id,
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            price: item.price,
            subtotal: item.quantity * item.price,
            productImage: item.productImage
        }));

        await OrderItem.bulkCreate(orderItems);

        // Create delivery record
        await Delivery.create({
            orderId: order.id,
            trackingNumber: order.orderNumber,
            estimatedDeliveryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days estimate
            timeline: [{
                status: 'pending',
                timestamp: new Date(),
                note: 'Order placed'
            }]
        });

        // Generate eSewa payment form
        const amountNum = parseFloat(totalAmount);
        const taxAmount = parseFloat((amountNum * 0.13).toFixed(2));
        const paymentTotal = parseFloat((amountNum + taxAmount).toFixed(2));
        const transactionUuid = Date.now().toString();

        // Create signature
        const message = `total_amount=${paymentTotal},transaction_uuid=${transactionUuid},product_code=EPAYTEST`;
        const secret = "8gBm/:&EnhH.1/q";
        const signature = crypto
            .createHmac("sha256", secret)
            .update(message)
            .digest("base64");

        const paymentData = {
            amount: amountNum,
            tax_amount: taxAmount,
            total_amount: paymentTotal,
            transaction_uuid: transactionUuid,
            product_code: "EPAYTEST",
            signature,
            signed_field_names: "total_amount,transaction_uuid,product_code",
            success_url: "http://localhost:5173/user/products/payment/success",
            failure_url: "http://localhost:5173/user/products/payment/failure",
            product_service_charge: 0,
            product_delivery_charge: 0,
        };

        return {
            success: true,
            message: 'Order created successfully. Redirecting to payment...',
            order: {
                id: order.id,
                orderNumber: order.orderNumber,
                totalAmount: order.totalAmount
            },
            payment: paymentData
        };
    } catch (error) {
        console.error('Create order error:', error);
        throw new Error('Failed to create order');
    }
};

// Get user orders
export const getUserOrdersService = async (userId) => {
    try {
        const orders = await Order.findAll({
            where: { userId },
            include: [
                {
                    model: OrderItem,
                    as: 'items'
                },
                {
                    model: Delivery,
                    as: 'delivery'
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        return {
            success: true,
            data: orders
        };
    } catch (error) {
        console.error('Get user orders error:', error);
        throw new Error('Failed to fetch orders');
    }
};

// Get order by ID
export const getOrderByIdService = async (orderId) => {
    try {
        const order = await Order.findByPk(orderId, {
            include: [
                {
                    model: OrderItem,
                    as: 'items'
                },
                {
                    model: Delivery,
                    as: 'delivery'
                },
                {
                    model: user,
                    as: 'user',
                    attributes: ['id', 'username', 'email', 'contact']
                }
            ]
        });

        if (!order) {
            throw new Error('Order not found');
        }

        return {
            success: true,
            data: order
        };
    } catch (error) {
        console.error('Get order error:', error);
        throw error;
    }
};

// Get all orders (admin)
export const getAllOrdersService = async (status = null, limit = 20, offset = 0) => {
    try {
        // Ensure limit and offset are numbers
        const limitNum = parseInt(limit) || 20;
        const offsetNum = parseInt(offset) || 0;
        const where = status ? { status } : {};

        const { count, rows } = await Order.findAndCountAll({
            where,
            include: [
                {
                    model: user,
                    as: 'user',
                    attributes: ['id', 'username', 'email']
                },
                {
                    model: OrderItem,
                    as: 'items'
                },
                {
                    model: Delivery,
                    as: 'delivery'
                }
            ],
            order: [['createdAt', 'DESC']],
            limit: limitNum,
            offset: offsetNum
        });

        return {
            success: true,
            data: rows,
            total: count,
            pages: Math.ceil(count / limitNum)
        };
    } catch (error) {
        console.error('Get all orders error:', error);
        throw new Error('Failed to fetch orders');
    }
};

// Update order status
export const updateOrderStatusService = async (orderId, status, adminNotes = null) => {
    try {
        const order = await Order.findByPk(orderId);

        if (!order) {
            throw new Error('Order not found');
        }

        // Update order status
        order.status = status;
        if (adminNotes) order.adminNotes = adminNotes;

        // Set timestamps based on status
        if (status === 'shipped') {
            order.shippedAt = new Date();
        } else if (status === 'delivered') {
            order.deliveredAt = new Date();
        } else if (status === 'completed') {
            order.completedAt = new Date();
        }

        await order.save();

        // Update delivery status
        const delivery = await Delivery.findOne({ where: { orderId } });
        if (delivery) {
            if (status === 'shipped') {
                delivery.status = 'picked_up';
                delivery.pickedUpAt = new Date();
            } else if (status === 'delivered') {
                delivery.status = 'delivered';
                delivery.deliveredAt = new Date();
            }
            console.log("thi is:",delivery.timeline);

            // Add to timeline
            if (!Array.isArray(delivery.timeline)) {
                delivery.timeline = [];
            }

            delivery.timeline.push({
                status: delivery.status,
                timestamp: new Date(),
                note: `Order ${status}`
            });
            await delivery.save();
        }

        return {
            success: true,
            message: `Order status updated to ${status}`,
            data: order
        };
    } catch (error) {
        console.error('Update order status error:', error);
        throw error;
    }
};

// Cancel order
export const cancelOrderService = async (orderId, reason) => {
    try {
        const order = await Order.findByPk(orderId);

        if (!order) {
            throw new Error('Order not found');
        }

        if (['delivered', 'completed', 'cancelled'].includes(order.status)) {
            throw new Error('Cannot cancel order with this status');
        }

        order.status = 'cancelled';
        await order.save();

        return {
            success: true,
            message: 'Order cancelled successfully',
            data: order
        };
    } catch (error) {
        console.error('Cancel order error:', error);
        throw error;
    }
};

// Get order statistics
export const getOrderStatsService = async () => {
    try {
        const stats = {
            totalOrders: await Order.count(),
            pending: await Order.count({ where: { status: 'pending' } }),
            shipped: await Order.count({ where: { status: 'shipped' } }),
            delivered: await Order.count({ where: { status: 'delivered' } }),
            completed: await Order.count({ where: { status: 'completed' } }),
            cancelled: await Order.count({ where: { status: 'cancelled' } }),
            totalRevenue: 0
        };

        // Calculate total revenue from completed orders
        const revenue = await Order.findAll({
            where: { status: 'completed' },
            attributes: [
                [sequelize.fn('SUM', sequelize.col('totalAmount')), 'total']
            ],
            raw: true
        });

        stats.totalRevenue = revenue[0]?.total || 0;

        return {
            success: true,
            data: stats
        };
    } catch (error) {
        console.error('Get order stats error:', error);
        throw error;
    }
};
