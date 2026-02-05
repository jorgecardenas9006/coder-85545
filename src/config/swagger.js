import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'AdoptMe API',
            version: '1.0.0',
            description: 'API REST para gestión de adopción de mascotas',
            contact: {
                name: 'AdoptMe Team',
            },
        },
        servers: [
            {
                url: 'http://localhost:8080',
                description: 'Servidor de desarrollo local',
            },
            {
                url: 'http://localhost:8080/api',
                description: 'API Base (con prefijo /api)',
            },
        ],
        tags: [
            {
                name: 'Users',
                description: 'Endpoints para gestión de usuarios',
            },
            {
                name: 'Pets',
                description: 'Endpoints para gestión de mascotas',
            },
            {
                name: 'Adoptions',
                description: 'Endpoints para gestión de adopciones',
            },
            {
                name: 'Sessions',
                description: 'Endpoints para autenticación',
            },
            {
                name: 'Mocks',
                description: 'Endpoints para generación de datos de prueba',
            },
        ],
        components: {
            schemas: {
                User: {
                    type: 'object',
                    properties: {
                        _id: {
                            type: 'string',
                            description: 'ID único del usuario',
                        },
                        first_name: {
                            type: 'string',
                            description: 'Nombre del usuario',
                        },
                        last_name: {
                            type: 'string',
                            description: 'Apellido del usuario',
                        },
                        email: {
                            type: 'string',
                            format: 'email',
                            description: 'Correo electrónico del usuario',
                        },
                        password: {
                            type: 'string',
                            description: 'Contraseña hasheada del usuario',
                        },
                        role: {
                            type: 'string',
                            enum: ['user', 'admin'],
                            description: 'Rol del usuario',
                        },
                        pets: {
                            type: 'array',
                            items: {
                                type: 'string',
                            },
                            description: 'Array de IDs de mascotas adoptadas',
                        },
                    },
                },
                Pet: {
                    type: 'object',
                    properties: {
                        _id: {
                            type: 'string',
                            description: 'ID único de la mascota',
                        },
                        name: {
                            type: 'string',
                            description: 'Nombre de la mascota',
                        },
                        specie: {
                            type: 'string',
                            description: 'Especie de la mascota',
                        },
                        birthDate: {
                            type: 'string',
                            format: 'date',
                            description: 'Fecha de nacimiento',
                        },
                        adopted: {
                            type: 'boolean',
                            description: 'Estado de adopción',
                        },
                        owner: {
                            type: 'string',
                            description: 'ID del dueño si está adoptada',
                        },
                        image: {
                            type: 'string',
                            description: 'URL de la imagen de la mascota',
                        },
                    },
                },
                Adoption: {
                    type: 'object',
                    properties: {
                        _id: {
                            type: 'string',
                            description: 'ID único de la adopción',
                        },
                        owner: {
                            type: 'string',
                            description: 'ID del usuario adoptante',
                        },
                        pet: {
                            type: 'string',
                            description: 'ID de la mascota adoptada',
                        },
                    },
                },
                SuccessResponse: {
                    type: 'object',
                    properties: {
                        status: {
                            type: 'string',
                            example: 'success',
                        },
                        payload: {
                            type: 'object',
                            description: 'Datos de respuesta',
                        },
                    },
                },
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        status: {
                            type: 'string',
                            example: 'error',
                        },
                        error: {
                            type: 'string',
                            description: 'Mensaje de error',
                        },
                        type: {
                            type: 'string',
                            description: 'Tipo de error',
                        },
                    },
                },
            },
            securitySchemes: {
                cookieAuth: {
                    type: 'apiKey',
                    in: 'cookie',
                    name: 'coderCookie',
                    description: 'Cookie JWT para autenticación',
                },
            },
        },
    },
    apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

export { swaggerUi, swaggerSpec };
