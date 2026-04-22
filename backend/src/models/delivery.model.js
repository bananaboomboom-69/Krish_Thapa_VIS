import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

const Delivery = sequelize.define('Delivery', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    orderId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'orders',
            key: 'id'
        },
        onDelete: 'CASCADE'
    },
    trackingNumber: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed'),
        defaultValue: 'pending'
    },
    // Delivery timestamps
    pickedUpAt: {
        type: DataTypes.DATE,
        allowNull: true
    },
    deliveredAt: {
        type: DataTypes.DATE,
        allowNull: true
    },
    failedAt: {
        type: DataTypes.DATE,
        allowNull: true
    },
    // Current location
    currentLatitude: {
        type: DataTypes.DECIMAL(10, 8),
        allowNull: true
    },
    currentLongitude: {
        type: DataTypes.DECIMAL(11, 8),
        allowNull: true
    },
    // Delivery person info
    deliveryPersonName: {
        type: DataTypes.STRING,
        allowNull: true
    },
    deliveryPersonContact: {
        type: DataTypes.STRING,
        allowNull: true
    },
    // Timeline/History (stored as JSON array for tracking)
    timeline: {
        type: DataTypes.JSON,
        defaultValue: [],
        comment: 'Array of {status, timestamp, location, note}'
    },
    estimatedDeliveryDate: {
        type: DataTypes.DATE,
        allowNull: true
    },
    failureReason: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    createdAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    updatedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'deliveries',
    timestamps: true
});

export default Delivery;
