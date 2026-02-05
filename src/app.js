import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import cors from 'cors';

import usersRouter from './routes/users.router.js';
import petsRouter from './routes/pets.router.js';
import adoptionsRouter from './routes/adoption.router.js';
import sessionsRouter from './routes/sessions.router.js';
import mocksRouter from './routes/mocks.router.js';

import logger, { httpLogger } from './utils/logger.js';
import errorHandler from './middlewares/errorHandler.js';
import { swaggerUi, swaggerSpec } from './config/swagger.js';

const app = express();
const PORT = process.env.PORT || 8080;

// Conexión a MongoDB
mongoose.connect(process.env.MONGO_URL || 'mongodb://localhost:27017/adoptme')
    .then(() => logger.info('Connected to MongoDB'))
    .catch((error) => logger.fatal('Failed to connect to MongoDB', { error: error.message }));

// Middlewares
app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use(httpLogger);

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use('/api/users', usersRouter);
app.use('/api/pets', petsRouter);
app.use('/api/adoptions', adoptionsRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/mocks', mocksRouter);

// Error handler (debe ir al final)
app.use(errorHandler);

app.listen(PORT, () => logger.info(`Server listening on port ${PORT}`));
