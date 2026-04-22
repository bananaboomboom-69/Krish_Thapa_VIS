
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001';

export const loginUser = async (email,password)=>{
    try{
        const response = await fetch(`${BACKEND_URL}/api/login`,{
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify({email,password})
        });

        if(!response.ok){
            const errorData = await response.json();
            throw new Error(errorData.message || "Failed to login");
        }

        return await response.json();
    }
    catch(err){
        console.log("Something went wrong during login",err.message);
        throw err;
    }
}

export const sendResetOtp = async(email)=>{
    try{
        const response = await fetch(`${BACKEND_URL}/api/forget-password`,{
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify({email})
        });

        if(!response.ok){
            const errorData = await response.json();
            throw new Error(errorData.message || "Failed to send password reset email");
        }

        return await response.json();
    }
    catch(err){
        console.log("Something went wrong during forget password",err.message);
        throw err;
    }
}

export const verifyResetOtp = async(email, otp)=>{
    try{
        const response = await fetch(`${BACKEND_URL}/api/verify-reset-otp`,{
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify({email, otp})
        });

        if(!response.ok){
            const errorData = await response.json();
            throw new Error(errorData.message || "Failed to verify OTP");
        }

        return await response.json();
    }
    catch(err){
        console.log("Something went wrong during OTP verification",err.message);
        throw err;
    }
}

export const resetPassword = async(email, newPassword)=>{
    try{
        const response = await fetch(`${BACKEND_URL}/api/reset-password`,{
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify({email, newPassword})
        });

        if(!response.ok){
            const errorData = await response.json();
            throw new Error(errorData.message || "Failed to reset password");
        }

        return await response.json();
    }
    catch(err){
        console.log("Something went wrong during password reset",err.message);
        throw err;
    }
}


