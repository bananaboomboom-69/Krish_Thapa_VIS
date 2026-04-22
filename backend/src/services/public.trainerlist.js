import { col, Model, Op } from "sequelize";
import Trainer from "../models/TrainerModels.js";
import user from "../models/usersModels.js";

export const getApprovedTrainerListService = async(limit=10,page=1,search="")=>{
    try{
        limit = parseInt(limit)
        page = parseInt(page)
        const offset = (page-1) * limit;
        
        // Base where clause - trainer must be verified
        let whereClause = {
            is_verified: true
        }

        // Build user where clause for search in username/email
        let userWhere = undefined;
        
        if(search && search.trim() !== ""){
            // Search can match: specialization OR username OR email
            userWhere = {
                [Op.or]: [
                    { username: { [Op.like]: `%${search}%` } },
                    { email: { [Op.like]: `%${search}%` } }
                ]
            }
            // Also add specialization to trainer search
            whereClause.specialization = { [Op.like]: `%${search}%` }
            // But we want OR between trainer and user searches, so we need to use a different approach
        }
        
        console.log("Search query:", search)
        
        const {count, rows: approvedTrainer} = await Trainer.findAndCountAll({
            attributes: [
                'id',
                'specialization',
                'type',
                'latitude',
                'longitude',
                'radius',
                'is_verified',
                'userId',
                'online_price',
                'offline_price',
                [col('User.username'), 'username'],
                [col('User.email'), 'email']
            ],
            where: search ? { [Op.or]: [
                { specialization: { [Op.like]: `%${search}%` } },
                { '$User.username$': { [Op.like]: `%${search}%` } },
                { '$User.email$': { [Op.like]: `%${search}%` } }
            ]} : { is_verified: true },
            include: {
                model: user,
                attributes: [],
                required: search ? true : false  // INNER JOIN if search, LEFT JOIN otherwise
            },
            limit: limit,
            offset: offset,
            subQuery: false,
            distinct: true
        })
        console.log("This is approved trainer",approvedTrainer);
        
        return {
            approvedTrainer,
            total: count,
            totalPages: Math.ceil(count / limit),
            currentPage: parseInt(page)
        };


    }
    catch(err){
        console.log("Something went wrong",err);
        throw err;

    }
}

export const getTrainerDetailService = async(trainerId)=>{
    try{
        const trainer = await Trainer.findOne({
            where: { id: trainerId, is_verified: true },
            attributes: [
                'id',
                'specialization',
                'type',
                'latitude',
                'longitude',
                'radius',
                'is_verified',
                'userId',
                'online_price',
                'offline_price',
                [col('User.id'), 'userId'],
                [col('User.username'), 'username'],
                [col('User.email'), 'email'],
                [col('User.contact'), 'contact']
            ],
            include: {
                model: user,
                attributes: []
            }
        });

        if(!trainer){
            throw new Error("Trainer not found or not verified");
        }

        return {
            trainer,
            success: true
        };
    }
    catch(err){
        console.log("Something went wrong",err);
        throw err;
    }
}
