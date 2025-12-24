import { Router } from 'express';
import usersController from '../controllers/users.controller.js';
import asyncHandler from '../middlewares/asyncHandler.js';

const router = Router();

router.get('/', asyncHandler(usersController.getAllUsers));
router.get('/:uid', asyncHandler(usersController.getUser));
router.put('/:uid', asyncHandler(usersController.updateUser));
router.delete('/:uid', asyncHandler(usersController.deleteUser));

export default router;
