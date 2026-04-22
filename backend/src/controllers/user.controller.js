import { registerUserService } from "../services/user.services.js";
import { sendPasswordResetOTP } from "../services/email.service.js";
import http from "../http/response.js";
import { sequelize } from "../config/db.js";
import user from "../models/usersModels.js";


import bcrypt from "bcrypt";
import { generateToken } from "../utils/validation.js";




// Register user api
export const registerUser = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { email, password, contact, username } = req.body;
   
    const result = await registerUserService(
        email,
        password,
        username, 
        contact);

    

    await transaction.commit();
    return http.created(res, result.message, result.data);

  } catch (error) {
    await transaction.rollback();
    return http.serverError(res, "Somthing went wrong", error.message);
  }
};


export const loginUser = async(req,res)=>{
  try{
    const {email,password} = req.body;

    const userExist = await user.findOne({
      where:{
        email
      }
    })

    if(!userExist){
      return res.status(404).json({
        message:"The user for this email doesn't exist"
      })
    }

    const hashedPassword = userExist.password;

    const isPasswordMatch = await bcrypt.compare(password,hashedPassword);

    if(!isPasswordMatch){
      return res.status(404).json({
        message:"Password doesn't match"
      })
    }


    const token = generateToken({
      id: userExist.id,
      role: userExist.role,
    });


    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: userExist.id,
        email: userExist.email,
        username: userExist.username,
        role: userExist.role,
      },
    });
    
    

  }
  catch(err){
    console.log(err.message)
    res.status(400).json({
      message:"Something went wrong"
    })

  }
}





export const sendResetOtp = async(req,res)=>{
  try{
      const {email} = req.body;
      const userExist = await user.findOne({
        where:{
          email
        }
      })

      if(!userExist){
        return res.status(404).json({
          message:"The user for this email doesn't exist"
        })
      }

      // Generate new OTP
      const resetOtp = Math.floor(100000 + Math.random() * 900000).toString();

      // Delete old OTP by marking as used (so it can't be used anymore)
      userExist.isOtpUsed = false;

      // Set new OTP
      userExist.passwordResetOtp = resetOtp;
      userExist.otpExpiration = Date.now() + 15 * 60 * 1000; // 15 minutes from now
      userExist.isOtpVerified = false; // Reset verification status
      await userExist.save();

      // Send OTP via email
      await sendPasswordResetOTP(email, resetOtp);

      res.status(200).json({
        message: "Password reset OTP sent to your email"
      });

  }
  catch(err){
    console.log(err.message)
    res.status(400).json({
      message:"Something went wrong"
    })

  }
}


export const verifyResetOtp = async(req,res)=>{
  try{
    const {email,otp} = req.body;

    const userExist = await user.findOne({
      where:{
        email
      }
    })

    if(!userExist){
      return res.status(404).json({
        message:"The user for this email doesn't exist"
      })
    }

    // Check if OTP is already used
    if(userExist.isOtpUsed){
      return res.status(400).json({
        message:"OTP has already been used"
      })
    }

    // Check if OTP is expired
    if(userExist.otpExpiration < Date.now()){
      return res.status(400).json({
        message:"OTP has expired"
      })
    }

    // Check if OTP matches
    if(userExist.passwordResetOtp !== otp){
      return res.status(400).json({
        message:"Invalid OTP"
      })
    }

    // Mark OTP as verified (but don't mark as used yet)
    userExist.isOtpVerified = true;
    await userExist.save();

    res.status(200).json({
      message:"OTP verified successfully. You can now reset your password."
    })

  }
  catch(err){
    console.log(err.message)
    res.status(400).json({
      message:"Something went wrong"
    })

  }
}

export const resetPassword = async(req,res)=>{
  try{
    const {email,newPassword} = req.body;

    const userExist = await user.findOne({
      where:{
        email
      }
    })

    if(!userExist){
      return res.status(404).json({
        message:"The user for this email doesn't exist"
      })
    }

    // Check if OTP has been verified
    if(!userExist.isOtpVerified){
      return res.status(400).json({
        message:"OTP not verified. Please verify OTP first."
      })
    }

    // Check if OTP has already been used
    if(userExist.isOtpUsed){
      return res.status(400).json({
        message:"OTP has already been used"
      })
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword,10);
    userExist.password = hashedPassword;
    
    // Mark OTP as used (so it can't be used again)
    userExist.isOtpUsed = true;
    userExist.isOtpVerified = false; // Reset verification for next time
    
    await userExist.save();

    res.status(200).json({
      message:"Password reset successful"
    })

  }
  catch(err){
    console.log(err.message)
    res.status(400).json({
      message:"Something went wrong"
    })

  }
}