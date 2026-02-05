import { Router } from 'express';
import petsController from '../controllers/pets.controller.js';
import uploader from '../utils/uploader.js';
import asyncHandler from '../middlewares/asyncHandler.js';

const router = Router();

router.get('/', asyncHandler(petsController.getAllPets));
router.post('/', asyncHandler(petsController.createPet));
router.post('/withimage', uploader.single('image'), asyncHandler(petsController.createPetWithImage));
router.put('/:pid', asyncHandler(petsController.updatePet));
router.delete('/:pid', asyncHandler(petsController.deletePet));

export default router;
