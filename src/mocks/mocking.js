import { faker } from '@faker-js/faker';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';

// Password encriptado una sola vez para reutilizar
let hashedPassword = null;

const getHashedPassword = async () => {
    if (!hashedPassword) {
        hashedPassword = await bcrypt.hash('coder123', 10);
    }
    return hashedPassword;
};

/**
 * Genera un array de usuarios mock con formato MongoDB
 * @param {number} count - Cantidad de usuarios a generar
 * @returns {Promise<Array>} Array de usuarios generados
 */
export const generateMockUsers = async (count = 50) => {
    const password = await getHashedPassword();
    const users = [];

    for (let i = 0; i < count; i++) {
        const firstName = faker.person.firstName();
        const lastName = faker.person.lastName();
        
        users.push({
            _id: new mongoose.Types.ObjectId(),
            first_name: firstName,
            last_name: lastName,
            email: faker.internet.email({ firstName, lastName }).toLowerCase(),
            password: password,
            role: faker.helpers.arrayElement(['user', 'admin']),
            pets: []
        });
    }

    return users;
};

/**
 * Genera un array de mascotas mock con formato MongoDB
 * @param {number} count - Cantidad de mascotas a generar
 * @returns {Array} Array de mascotas generadas
 */
export const generateMockPets = (count = 100) => {
    const species = ['dog', 'cat', 'rabbit', 'hamster', 'parrot', 'turtle', 'fish', 'guinea pig'];
    const pets = [];

    for (let i = 0; i < count; i++) {
        pets.push({
            _id: new mongoose.Types.ObjectId(),
            name: faker.animal.petName(),
            specie: faker.helpers.arrayElement(species),
            birthDate: faker.date.past({ years: 10 }),
            adopted: false,
            owner: null,
            image: faker.image.urlLoremFlickr({ category: 'animals' })
        });
    }

    return pets;
};
