import {sequelize} from "../config/db.js";
import user from "../models/usersModels.js";

import Trainer from "../models/TrainerModels.js";
import TrainerDocument from "../models/trainerdocument.model.js";

import { TrainerCourse } from "../models/trainerCourse.js";
import { CourseWeek } from "../models/trainer.weeks.js";
import { CourseMaterial } from "../models/trainer.lecture.js";

// Define associations
user.hasOne(Trainer, { foreignKey: 'userId', onDelete: 'CASCADE' });
Trainer.belongsTo(user, { foreignKey: 'userId' });

Trainer.hasMany(TrainerDocument, { foreignKey: 'trainerId', onDelete: 'CASCADE' });
TrainerDocument.belongsTo(Trainer, { foreignKey: 'trainerId' });

Trainer.hasMany(TrainerCourse, { foreignKey: 'trainerId', onDelete: 'CASCADE' });
TrainerCourse.belongsTo(Trainer, { foreignKey: 'trainerId' });

TrainerCourse.hasMany(CourseWeek, { foreignKey: 'courseId', onDelete: 'CASCADE' });
CourseWeek.belongsTo(TrainerCourse, { foreignKey: 'courseId' });

TrainerCourse.hasMany(CourseMaterial, { foreignKey: 'courseId', onDelete: 'CASCADE' });
CourseMaterial.belongsTo(TrainerCourse, { foreignKey: 'courseId' });

// Sync database

const syncDatabase = async()=>{
    try{
        await sequelize.authenticate();
        
        const seque = await sequelize.sync({
            alter:false
        })
        console.log("database synced    ");
    }
    catch(err){
        console.log("something went wrong",err);
    }
}

export default syncDatabase;