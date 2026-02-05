import supertest from 'supertest';
import { expect } from 'chai';
import mongoose from 'mongoose';

const requester = supertest('http://localhost:8080');

describe('Testing Adoptions Router', function () {
    this.timeout(10000);

    let testUser;
    let testPet;
    let testAdoptionId;
    let cookie;

    before(async function () {
        // Conectar a la base de datos de test
        const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/adoptme_test';
        await mongoose.connect(mongoUrl);
    });

    after(async function () {
        // Limpiar y desconectar
        await mongoose.connection.close();
    });

    // Test 1: Obtener todas las adopciones
    describe('GET /api/adoptions', () => {
        it('Debe retornar todas las adopciones', async () => {
            const response = await requester.get('/api/adoptions');

            expect(response.status).to.equal(200);
            expect(response.body).to.have.property('status', 'success');
            expect(response.body).to.have.property('payload');
            expect(response.body.payload).to.be.an('array');
        });

        it('Debe retornar status 200 incluso si no hay adopciones', async () => {
            const response = await requester.get('/api/adoptions');

            expect(response.status).to.equal(200);
            expect(response.body.status).to.equal('success');
        });
    });

    // Test 2: Crear recursos necesarios para testing de adopción
    describe('Setup - Crear usuario y mascota de prueba', () => {
        it('Debe crear un usuario de prueba', async () => {
            const newUser = {
                first_name: 'Test',
                last_name: 'Adoption',
                email: `testadopt${Date.now()}@test.com`,
                password: 'test123',
            };

            const response = await requester
                .post('/api/sessions/register')
                .send(newUser);

            expect(response.status).to.equal(200);
            expect(response.body.status).to.equal('success');
            
            // Obtener el usuario creado
            const loginResponse = await requester
                .post('/api/sessions/login')
                .send({ email: newUser.email, password: newUser.password });

            cookie = loginResponse.headers['set-cookie'];
            
            // Buscar el usuario por email
            const usersResponse = await requester.get('/api/users');
            testUser = usersResponse.body.payload.find(u => u.email === newUser.email);
            
            expect(testUser).to.exist;
            expect(testUser).to.have.property('_id');
        });

        it('Debe crear una mascota de prueba', async () => {
            const newPet = {
                name: 'TestPet',
                specie: 'dog',
                birthDate: '2020-01-01',
            };

            const response = await requester
                .post('/api/pets')
                .send(newPet);

            expect(response.status).to.equal(200);
            expect(response.body.status).to.equal('success');
            expect(response.body.payload).to.have.property('_id');
            
            testPet = response.body.payload;
        });
    });

    // Test 3: Crear una adopción
    describe('POST /api/adoptions/:uid/:pid', () => {
        it('Debe crear una adopción exitosamente', async () => {
            const response = await requester
                .post(`/api/adoptions/${testUser._id}/${testPet._id}`);

            expect(response.status).to.equal(200);
            expect(response.body).to.have.property('status', 'success');
            expect(response.body).to.have.property('message', 'Pet adopted');
        });

        it('Debe retornar error 404 si el usuario no existe', async () => {
            const fakeUserId = new mongoose.Types.ObjectId();
            const response = await requester
                .post(`/api/adoptions/${fakeUserId}/${testPet._id}`);

            expect(response.status).to.equal(404);
            expect(response.body).to.have.property('status', 'error');
        });

        it('Debe retornar error 404 si la mascota no existe', async () => {
            const fakePetId = new mongoose.Types.ObjectId();
            const response = await requester
                .post(`/api/adoptions/${testUser._id}/${fakePetId}`);

            expect(response.status).to.equal(404);
            expect(response.body).to.have.property('status', 'error');
        });

        it('Debe retornar error si la mascota ya está adoptada', async () => {
            // Crear otra mascota y adoptarla
            const newPet = {
                name: 'AlreadyAdopted',
                specie: 'cat',
                birthDate: '2021-01-01',
            };

            const petResponse = await requester
                .post('/api/pets')
                .send(newPet);

            const petId = petResponse.body.payload._id;

            // Crear otro usuario
            const newUser = {
                first_name: 'Another',
                last_name: 'User',
                email: `another${Date.now()}@test.com`,
                password: 'test123',
            };

            const userResponse = await requester
                .post('/api/sessions/register')
                .send(newUser);

            const usersResponse = await requester.get('/api/users');
            const anotherUser = usersResponse.body.payload.find(u => u.email === newUser.email);

            // Adoptar la mascota
            await requester.post(`/api/adoptions/${anotherUser._id}/${petId}`);

            // Intentar adoptar la misma mascota de nuevo
            const response = await requester
                .post(`/api/adoptions/${testUser._id}/${petId}`);

            expect(response.status).to.be.oneOf([400, 422]);
            expect(response.body).to.have.property('status', 'error');
        });
    });

    // Test 4: Obtener una adopción específica
    describe('GET /api/adoptions/:aid', () => {
        before(async () => {
            // Obtener todas las adopciones y guardar una para testing
            const response = await requester.get('/api/adoptions');
            if (response.body.payload.length > 0) {
                testAdoptionId = response.body.payload[0]._id;
            }
        });

        it('Debe obtener una adopción por ID', async () => {
            if (!testAdoptionId) {
                this.skip();
            }

            const response = await requester.get(`/api/adoptions/${testAdoptionId}`);

            expect(response.status).to.equal(200);
            expect(response.body).to.have.property('status', 'success');
            expect(response.body.payload).to.have.property('_id', testAdoptionId);
            expect(response.body.payload).to.have.property('owner');
            expect(response.body.payload).to.have.property('pet');
        });

        it('Debe retornar error 404 si la adopción no existe', async () => {
            const fakeAdoptionId = new mongoose.Types.ObjectId();
            const response = await requester.get(`/api/adoptions/${fakeAdoptionId}`);

            expect(response.status).to.equal(404);
            expect(response.body).to.have.property('status', 'error');
        });

        it('Debe retornar error si el ID no es válido', async () => {
            const response = await requester.get('/api/adoptions/invalid-id');

            expect(response.status).to.be.oneOf([400, 500]);
            expect(response.body).to.have.property('status', 'error');
        });
    });

    // Test 5: Validaciones adicionales
    describe('Validaciones adicionales', () => {
        it('El endpoint GET /api/adoptions debe retornar un array', async () => {
            const response = await requester.get('/api/adoptions');
            
            expect(response.body.payload).to.be.an('array');
        });

        it('Cada adopción debe tener las propiedades requeridas', async () => {
            const response = await requester.get('/api/adoptions');
            
            if (response.body.payload.length > 0) {
                const adoption = response.body.payload[0];
                expect(adoption).to.have.property('_id');
                expect(adoption).to.have.property('owner');
                expect(adoption).to.have.property('pet');
            }
        });
    });
});
