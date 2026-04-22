import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';


const Trainer = sequelize.define(
    "Trainer", {
    specialization: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    type: { 
        type: DataTypes.STRING,
        allowNull: false,
    },
    latitude: {
        type: DataTypes.DECIMAL(9, 6),
        allowNull: false,
    },
    longitude: {
        type: DataTypes.DECIMAL(9, 6),
        allowNull: false,
    },
    radius: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    is_verified:{
        type: DataTypes.BOOLEAN,
        defaultValue:false
    },
    online_price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        comment: "Price for online training (per session or monthly)"
    },
    offline_price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        comment: "Price for offline training (per session or monthly)"
    },
    online_available: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        comment: "Can this trainer offer online training"
    },
    offline_available: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        comment: "Can this trainer offer offline training"
    }
}
)

export default Trainer;