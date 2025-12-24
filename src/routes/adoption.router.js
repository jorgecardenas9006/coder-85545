import { Router } from 'express';
import adoptionsController from '../controllers/adoptions.controller.js';
import asyncHandler from '../middlewares/asyncHandler.js';

const router = Router();

router.get('/', asyncHandler(adoptionsController.getAllAdoptions));
router.get('/:aid', asyncHandler(adoptionsController.getAdoption));
router.post('/:uid/:pid', asyncHandler(adoptionsController.createAdoption));

export default router;
