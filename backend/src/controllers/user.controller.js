import { registerUserService } from "../services/user.services.js";
import http from "../http/response.js";
import { sequelize } from "../config/db.js";


// Register user api
const registerUser = async (req, res) => {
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

export default registerUser;
