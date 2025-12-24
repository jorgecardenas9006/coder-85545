import { Router } from 'express';
import { generateMockUsers, generateMockPets } from '../mocks/mocking.js';
import { usersService, petsService } from '../services/index.js';
import logger from '../utils/logger.js';
import { AppError, ErrorTypes } from '../middlewares/errorHandler.js';
import asyncHandler from '../middlewares/asyncHandler.js';

const router = Router();

/**
 * GET /api/mocks/mockingpets
 * Genera 100 mascotas mock (o la cantidad especificada en query param)
 */
router.get('/mockingpets', (req, res) => {
    const count = parseInt(req.query.count) || 100;
    const pets = generateMockPets(count);
    
    logger.debug(`Generated ${count} mock pets`);
    res.send({ status: 'success', payload: pets });
});

/**
 * GET /api/mocks/mockingusers
 * Genera 50 usuarios mock con contraseña encriptada
 */
router.get('/mockingusers', asyncHandler(async (req, res) => {
    const count = parseInt(req.query.count) || 50;
    const users = await generateMockUsers(count);
    
    logger.debug(`Generated ${count} mock users`);
    res.send({ status: 'success', payload: users });
}));

/**
 * POST /api/mocks/generateData
 * Genera e inserta usuarios y mascotas en la base de datos
 * Body: { users: number, pets: number }
 */
router.post('/generateData', asyncHandler(async (req, res) => {
    const { users = 0, pets = 0 } = req.body;

    const usersCount = parseInt(users);
    const petsCount = parseInt(pets);

    if (isNaN(usersCount) || isNaN(petsCount)) {
        throw new AppError(
            ErrorTypes.INVALID_PARAMS, 
            'Los parámetros users y pets deben ser números válidos'
        );
    }

    let insertedUsers = [];
    let insertedPets = [];

    // Generar e insertar usuarios
    if (usersCount > 0) {
        logger.info(`Generating ${usersCount} users...`);
        const mockUsers = await generateMockUsers(usersCount);
        const usersToInsert = mockUsers.map(({ _id, ...user }) => user);
        
        for (const user of usersToInsert) {
            const created = await usersService.create(user);
            insertedUsers.push(created);
        }
    }

    // Generar e insertar mascotas
    if (petsCount > 0) {
        logger.info(`Generating ${petsCount} pets...`);
        const mockPets = generateMockPets(petsCount);
        const petsToInsert = mockPets.map(({ _id, ...pet }) => pet);
        
        for (const pet of petsToInsert) {
            const created = await petsService.create(pet);
            insertedPets.push(created);
        }
    }

    logger.info(`Data generated: ${insertedUsers.length} users, ${insertedPets.length} pets inserted`);

    res.send({
        status: 'success',
        message: `Se insertaron ${insertedUsers.length} usuarios y ${insertedPets.length} mascotas`,
        payload: {
            usersInserted: insertedUsers.length,
            petsInserted: insertedPets.length
        }
    });
}));

export default router;
