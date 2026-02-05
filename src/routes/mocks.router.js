import { Router } from 'express';
import { generateMockUsers, generateMockPets } from '../mocks/mocking.js';
import { usersService, petsService } from '../services/index.js';
import logger from '../utils/logger.js';
import { AppError, ErrorTypes } from '../middlewares/errorHandler.js';
import asyncHandler from '../middlewares/asyncHandler.js';

const router = Router();

/**
 * @swagger
 * /api/mocks/mockingpets:
 *   get:
 *     summary: Generar mascotas mock
 *     tags: [Mocks]
 *     description: Genera mascotas simuladas para testing (no se insertan en la base de datos)
 *     parameters:
 *       - in: query
 *         name: count
 *         schema:
 *           type: integer
 *           default: 100
 *         description: Cantidad de mascotas a generar
 *     responses:
 *       200:
 *         description: Mascotas generadas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 payload:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Pet'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/mockingpets', (req, res) => {
    const count = parseInt(req.query.count) || 100;
    const pets = generateMockPets(count);
    
    logger.debug(`Generated ${count} mock pets`);
    res.send({ status: 'success', payload: pets });
});

/**
 * @swagger
 * /api/mocks/mockingusers:
 *   get:
 *     summary: Generar usuarios mock
 *     tags: [Mocks]
 *     description: Genera usuarios simulados con contraseñas encriptadas para testing (no se insertan en la base de datos)
 *     parameters:
 *       - in: query
 *         name: count
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Cantidad de usuarios a generar
 *     responses:
 *       200:
 *         description: Usuarios generados exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 payload:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/mockingusers', asyncHandler(async (req, res) => {
    const count = parseInt(req.query.count) || 50;
    const users = await generateMockUsers(count);
    
    logger.debug(`Generated ${count} mock users`);
    res.send({ status: 'success', payload: users });
}));

/**
 * @swagger
 * /api/mocks/generateData:
 *   post:
 *     summary: Generar e insertar datos mock en la BD
 *     tags: [Mocks]
 *     description: Genera e inserta usuarios y mascotas simulados directamente en la base de datos
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               users:
 *                 type: integer
 *                 description: Cantidad de usuarios a generar e insertar
 *                 example: 5
 *                 default: 0
 *               pets:
 *                 type: integer
 *                 description: Cantidad de mascotas a generar e insertar
 *                 example: 10
 *                 default: 0
 *     responses:
 *       200:
 *         description: Datos generados e insertados exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Se insertaron 5 usuarios y 10 mascotas
 *                 payload:
 *                   type: object
 *                   properties:
 *                     usersInserted:
 *                       type: integer
 *                       example: 5
 *                     petsInserted:
 *                       type: integer
 *                       example: 10
 *       400:
 *         description: Parámetros inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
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
