import { adoptionsService, petsService, usersService } from "../services/index.js";
import logger from "../utils/logger.js";
import { AppError, ErrorTypes } from "../middlewares/errorHandler.js";

const getAllAdoptions = async (req, res) => {
    const result = await adoptionsService.getAll();
    logger.debug(`Retrieved ${result.length} adoptions`);
    res.send({ status: "success", payload: result });
};

const getAdoption = async (req, res) => {
    const adoptionId = req.params.aid;
    const adoption = await adoptionsService.getBy({ _id: adoptionId });
    
    if (!adoption) {
        throw new AppError(ErrorTypes.NOT_FOUND, "Adoption not found", { adoptionId });
    }
    
    res.send({ status: "success", payload: adoption });
};

const createAdoption = async (req, res) => {
    const { uid, pid } = req.params;
    
    const user = await usersService.getUserById(uid);
    if (!user) {
        throw new AppError(ErrorTypes.NOT_FOUND, "User not found", { userId: uid });
    }
    
    const pet = await petsService.getBy({ _id: pid });
    if (!pet) {
        throw new AppError(ErrorTypes.NOT_FOUND, "Pet not found", { petId: pid });
    }
    
    if (pet.adopted) {
        throw new AppError(ErrorTypes.INVALID_PARAMS, "Pet is already adopted", { petId: pid });
    }
    
    user.pets.push(pet._id);
    await usersService.update(user._id, { pets: user.pets });
    await petsService.update(pet._id, { adopted: true, owner: user._id });
    await adoptionsService.create({ owner: user._id, pet: pet._id });
    
    logger.info(`Adoption created: User ${uid} adopted pet ${pid}`);
    res.send({ status: "success", message: "Pet adopted" });
};

export default {
    createAdoption,
    getAllAdoptions,
    getAdoption
};
