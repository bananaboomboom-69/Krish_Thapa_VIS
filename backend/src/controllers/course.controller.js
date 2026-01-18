import { TrainerCourse } from "../models/trainerCourse.js"

export const createCourse = async(req,res)=>{
    // role based authentication baki xa
    try{
        const course = await TrainerCourse.create({
            
        })

    }
    catch(err){

    }
}