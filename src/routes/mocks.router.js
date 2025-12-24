import { Router } from 'express';
import { generateMockUsers, generateMockPets } from '../mocks/mocking.js';
import { usersService, petsService } from '../services/index.js';

const router = Router();

/**
 * GET /api/mocks/mockingpets
 * Genera 100 mascotas mock (o la cantidad especificada en query param)
 */
router.get('/mockingpets', (req, res) => {
    const count = parseInt(req.query.count) || 100;
    const pets = generateMockPets(count);
    res.send({ status: 'success', payload: pets });
});

/**
 * GET /api/mocks/mockingusers
 * Genera 50 usuarios mock con contraseña encriptada
 */
router.get('/mockingusers', async (req, res) => {
    const count = parseInt(req.query.count) || 50;
    const users = await generateMockUsers(count);
    res.send({ status: 'success', payload: users });
});

/**
 * POST /api/mocks/generateData
 * Genera e inserta usuarios y mascotas en la base de datos
 * Body: { users: number, pets: number }
 */
router.post('/generateData', async (req, res) => {
    try {
        const { users = 0, pets = 0 } = req.body;

        const usersCount = parseInt(users);
        const petsCount = parseInt(pets);

        if (isNaN(usersCount) || isNaN(petsCount)) {
            return res.status(400).send({ 
                status: 'error', 
                error: 'Los parámetros users y pets deben ser números válidos' 
            });
        }

        let insertedUsers = [];
        let insertedPets = [];

        // Generar e insertar usuarios
        if (usersCount > 0) {
            const mockUsers = await generateMockUsers(usersCount);
            // Remover _id para que MongoDB genere los IDs
            const usersToInsert = mockUsers.map(({ _id, ...user }) => user);
            
            for (const user of usersToInsert) {
                const created = await usersService.create(user);
                insertedUsers.push(created);
            }
        }

        // Generar e insertar mascotas
        if (petsCount > 0) {
            const mockPets = generateMockPets(petsCount);
            // Remover _id para que MongoDB genere los IDs
            const petsToInsert = mockPets.map(({ _id, ...pet }) => pet);
            
            for (const pet of petsToInsert) {
                const created = await petsService.create(pet);
                insertedPets.push(created);
            }
        }

        res.send({
            status: 'success',
            message: `Se insertaron ${insertedUsers.length} usuarios y ${insertedPets.length} mascotas`,
            payload: {
                usersInserted: insertedUsers.length,
                petsInserted: insertedPets.length
            }
        });
    } catch (error) {
        console.error('Error en generateData:', error);
        res.status(500).send({ 
            status: 'error', 
            error: 'Error al generar datos',
            details: error.message 
        });
    }
});

export default router;

