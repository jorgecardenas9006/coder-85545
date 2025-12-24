import bcrypt from 'bcrypt';
import mongoose from 'mongoose';

// Datos para generar nombres y especies aleatorias
const firstNames = ['Juan', 'María', 'Carlos', 'Ana', 'Pedro', 'Laura', 'Diego', 'Sofía', 'Luis', 'Valentina', 'Andrés', 'Camila', 'Jorge', 'Isabella', 'Ricardo', 'Lucía', 'Fernando', 'Paula', 'Gabriel', 'Martina'];
const lastNames = ['García', 'Rodríguez', 'Martínez', 'López', 'González', 'Hernández', 'Pérez', 'Sánchez', 'Ramírez', 'Torres', 'Flores', 'Rivera', 'Gómez', 'Díaz', 'Reyes', 'Morales', 'Jiménez', 'Ruiz', 'Álvarez', 'Romero'];
const petNames = ['Max', 'Bella', 'Charlie', 'Luna', 'Cooper', 'Daisy', 'Buddy', 'Sadie', 'Rocky', 'Molly', 'Bear', 'Bailey', 'Duke', 'Maggie', 'Tucker', 'Sophie', 'Jack', 'Chloe', 'Oliver', 'Lucy'];
const species = ['dog', 'cat', 'rabbit', 'hamster', 'parrot', 'turtle', 'fish', 'guinea pig'];

// Password encriptado una sola vez para reutilizar
let hashedPassword = null;

const getHashedPassword = async () => {
    if (!hashedPassword) {
        hashedPassword = await bcrypt.hash('coder123', 10);
    }
    return hashedPassword;
};

const getRandomElement = (array) => array[Math.floor(Math.random() * array.length)];

const getRandomDate = (startYear = 2015, endYear = 2023) => {
    const start = new Date(startYear, 0, 1);
    const end = new Date(endYear, 11, 31);
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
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
        const firstName = getRandomElement(firstNames);
        const lastName = getRandomElement(lastNames);
        
        users.push({
            _id: new mongoose.Types.ObjectId(),
            first_name: firstName,
            last_name: lastName,
            email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`,
            password: password,
            role: Math.random() > 0.5 ? 'user' : 'admin',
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
    const pets = [];

    for (let i = 0; i < count; i++) {
        pets.push({
            _id: new mongoose.Types.ObjectId(),
            name: getRandomElement(petNames),
            specie: getRandomElement(species),
            birthDate: getRandomDate(),
            adopted: false,
            owner: null,
            image: null
        });
    }

    return pets;
};

