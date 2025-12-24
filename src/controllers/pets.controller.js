import PetDTO from "../dto/Pet.dto.js";
import { petsService } from "../services/index.js";
import __dirname from "../utils/index.js";
import logger from "../utils/logger.js";
import { AppError, ErrorTypes } from "../middlewares/errorHandler.js";

const getAllPets = async (req, res) => {
    const pets = await petsService.getAll();
    logger.debug(`Retrieved ${pets.length} pets`);
    res.send({ status: "success", payload: pets });
};

const createPet = async (req, res) => {
    const { name, specie, birthDate } = req.body;
    
    if (!name || !specie || !birthDate) {
        throw new AppError(ErrorTypes.INVALID_PARAMS, "Incomplete values", { 
            required: ["name", "specie", "birthDate"] 
        });
    }
    
    const pet = PetDTO.getPetInputFrom({ name, specie, birthDate });
    const result = await petsService.create(pet);
    
    logger.info(`Pet created: ${name} (${specie})`);
    res.send({ status: "success", payload: result });
};

const updatePet = async (req, res) => {
    const petUpdateBody = req.body;
    const petId = req.params.pid;
    
    await petsService.update(petId, petUpdateBody);
    
    logger.info(`Pet updated: ${petId}`);
    res.send({ status: "success", message: "pet updated" });
};

const deletePet = async (req, res) => {
    const petId = req.params.pid;
    
    await petsService.delete(petId);
    
    logger.info(`Pet deleted: ${petId}`);
    res.send({ status: "success", message: "pet deleted" });
};

const createPetWithImage = async (req, res) => {
    const file = req.file;
    const { name, specie, birthDate } = req.body;
    
    if (!name || !specie || !birthDate) {
        throw new AppError(ErrorTypes.INVALID_PARAMS, "Incomplete values", { 
            required: ["name", "specie", "birthDate"] 
        });
    }
    
    logger.debug(`Creating pet with image: ${file?.filename}`);
    
    const pet = PetDTO.getPetInputFrom({
        name,
        specie,
        birthDate,
        image: `${__dirname}/../public/img/${file.filename}`
    });
    
    const result = await petsService.create(pet);
    
    logger.info(`Pet created with image: ${name} (${specie})`);
    res.send({ status: "success", payload: result });
};

export default {
    getAllPets,
    createPet,
    updatePet,
    deletePet,
    createPetWithImage
};
