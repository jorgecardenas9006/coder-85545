import { usersService } from "../services/index.js";
import logger from "../utils/logger.js";
import { AppError, ErrorTypes } from "../middlewares/errorHandler.js";

const getAllUsers = async (req, res) => {
    const users = await usersService.getAll();
    logger.debug(`Retrieved ${users.length} users`);
    res.send({ status: "success", payload: users });
};

const getUser = async (req, res) => {
    const userId = req.params.uid;
    const user = await usersService.getUserById(userId);
    
    if (!user) {
        throw new AppError(ErrorTypes.NOT_FOUND, "User not found", { userId });
    }
    
    res.send({ status: "success", payload: user });
};

const updateUser = async (req, res) => {
    const updateBody = req.body;
    const userId = req.params.uid;
    
    const user = await usersService.getUserById(userId);
    if (!user) {
        throw new AppError(ErrorTypes.NOT_FOUND, "User not found", { userId });
    }
    
    await usersService.update(userId, updateBody);
    
    logger.info(`User updated: ${userId}`);
    res.send({ status: "success", message: "User updated" });
};

const deleteUser = async (req, res) => {
    const userId = req.params.uid;
    
    await usersService.delete(userId);
    
    logger.info(`User deleted: ${userId}`);
    res.send({ status: "success", message: "User deleted" });
};

export default {
    deleteUser,
    getAllUsers,
    getUser,
    updateUser
};
