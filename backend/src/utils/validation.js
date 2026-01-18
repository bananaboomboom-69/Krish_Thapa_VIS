export const fieldValidation = (...data) => {
    for (let value of data) {
        if (!value) {
            return false;
        }
    }
    return true;
};


export const verifyToken = (token)=>{
    try{
        const decoded = jwt.verify(token,process.env.JWT_SECRET);
        return decoded;

    }
    catch(err){
        return null;
    }
}

export const generateToken = (payload)=>{
    const token = jwt.sign(payload,process.env.JWT_SECRET,{
        expiresIn:"7d"
    });
    return token;
}
