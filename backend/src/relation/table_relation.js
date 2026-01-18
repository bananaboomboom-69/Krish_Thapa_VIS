import { TrainerCourse } from "../models/trainerCourse.js";
import { CourseWeek } from "../models/trainer.weeks.js";
import { CourseMaterial } from "../models/trainer.lecture.js";

import user from "../models/usersModels.js";

import Trainer from "../models/TrainerModels.js";
import { sequelize } from "../config/db";

Trainer.hasMany(TrainerCourse, { foreignKey: "trainerId", as: "courses" });
TrainerCourse.belongsTo(Trainer, { foreignKey: "trainerId", as: "trainer" });

TrainerCourse.hasMany(CourseWeek, { foreignKey: "courseId", as: "weeks" });
CourseWeek.belongsTo(TrainerCourse, { foreignKey: "courseId", as: "course" });

CourseWeek.hasMany(CourseMaterial, { foreignKey: "weekId", as: "materials" });
CourseMaterial.belongsTo(CourseWeek, { foreignKey: "weekId", as: "week" });

user.hasOne(Trainer, { foreignKey: "userId", as: "trainerProfile" });
Trainer.belongsTo(user, { foreignKey: "userId", as: "user" });


const syncDatabase = async()=>{
    try{
        const authenticate = await sequelize.authenticate();
        console.log("Database connected successfully");
        
        await sequelize.sync({alter:true});
        console.log("All models were synchronized successfully.");

    }
    catch(err){
        console.error("Error connecting to the database:", err);
    }
}

syncDatabase();