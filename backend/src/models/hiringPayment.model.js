import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

const HiringPayment = sequelize.define(
    "HiringPayment",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        hiringId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'TrainerHirings',
                key: 'id'
            }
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
        amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            comment: "Amount paid for the hiring"
        },
        currency: {
            type: DataTypes.STRING(3),
            defaultValue: 'NPR',
            comment: "Currency of payment (NPR for eSewa)"
        },
        paymentGateway: {
            type: DataTypes.STRING,
            defaultValue: 'esewa',
            comment: "Payment gateway used (esewa, stripe, etc.)"
        },
        transactionId: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            comment: "Unique transaction ID from payment gateway"
        },
        paymentStatus: {
            type: DataTypes.ENUM('pending', 'completed', 'failed', 'cancelled'),
            defaultValue: 'pending',
            comment: "Payment verification status"
        },
        paymentDetails: {
            type: DataTypes.JSON,
            allowNull: true,
            comment: "Full response from payment gateway"
        },
        paidAt: {
            type: DataTypes.DATE,
            allowNull: true,
            comment: "When the payment was completed"
        },
        verifiedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            comment: "When the payment was verified"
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
        tableName: 'HiringPayments'
    }
);

export default HiringPayment;
