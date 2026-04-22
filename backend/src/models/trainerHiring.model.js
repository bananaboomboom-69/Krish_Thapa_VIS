import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

const TrainerHiring = sequelize.define(
    "TrainerHiring",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Users',
                key: 'id'
            }
        },
        trainerId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Trainers',
                key: 'id'
            }
        },
        hiringType: {
            type: DataTypes.ENUM('online', 'offline'),
            allowNull: false,
            comment: "Type of training: online or offline"
        },
        status: {
            type: DataTypes.ENUM('pending', 'accepted', 'rejected', 'cancelled', 'completed'),
            defaultValue: 'pending',
            comment: "Status of the hiring request"
        },
        price: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            comment: "Price agreed upon for the hiring"
        },
        paymentStatus: {
            type: DataTypes.ENUM('unpaid', 'paid', 'refunded'),
            defaultValue: 'unpaid',
            comment: "Payment status for online hiring"
        },
        paymentId: {
            type: DataTypes.STRING,
            allowNull: true,
            comment: "eSewa or payment gateway transaction ID"
        },
        startDate: {
            type: DataTypes.DATE,
            allowNull: true,
            comment: "When the training should start"
        },
        endDate: {
            type: DataTypes.DATE,
            allowNull: true,
            comment: "When the training should end"
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true,
            comment: "Additional notes from user or trainer"
        },
        rejectionReason: {
            type: DataTypes.TEXT,
            allowNull: true,
            comment: "Reason for rejection if status is rejected"
        },
        createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        },
        updatedAt: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        }
    },
    {
        timestamps: true,
        tableName: 'TrainerHirings'
    }
);

export default TrainerHiring;
