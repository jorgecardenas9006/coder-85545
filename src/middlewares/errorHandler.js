import logger from '../utils/logger.js';

// Diccionario de errores conocidos
export const ErrorTypes = {
    INVALID_PARAMS: 'INVALID_PARAMS',
    NOT_FOUND: 'NOT_FOUND',
    ALREADY_EXISTS: 'ALREADY_EXISTS',
    UNAUTHORIZED: 'UNAUTHORIZED',
    FORBIDDEN: 'FORBIDDEN',
    DATABASE_ERROR: 'DATABASE_ERROR',
    INTERNAL_ERROR: 'INTERNAL_ERROR'
};

// Mapeo de errores a códigos HTTP
const errorStatusMap = {
    [ErrorTypes.INVALID_PARAMS]: 400,
    [ErrorTypes.NOT_FOUND]: 404,
    [ErrorTypes.ALREADY_EXISTS]: 409,
    [ErrorTypes.UNAUTHORIZED]: 401,
    [ErrorTypes.FORBIDDEN]: 403,
    [ErrorTypes.DATABASE_ERROR]: 500,
    [ErrorTypes.INTERNAL_ERROR]: 500
};

// Clase de error personalizada
export class AppError extends Error {
    constructor(type, message, details = null) {
        super(message);
        this.type = type;
        this.details = details;
        this.statusCode = errorStatusMap[type] || 500;
    }
}

// Middleware de manejo de errores
const errorHandler = (err, req, res, next) => {
    // Log del error
    const errorLog = {
        type: err.type || 'UNKNOWN',
        message: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method,
        body: req.body,
        params: req.params,
        query: req.query
    };

    if (err instanceof AppError) {
        logger.error(`[${err.type}] ${err.message}`, { 
            details: err.details,
            path: req.path 
        });
        
        return res.status(err.statusCode).send({
            status: 'error',
            error: err.message,
            type: err.type,
            details: err.details
        });
    }

    // Error no controlado
    logger.error('Unhandled Error', errorLog);

    // En producción, no exponer detalles del error
    const isDev = process.env.NODE_ENV !== 'production';
    
    res.status(500).send({
        status: 'error',
        error: isDev ? err.message : 'Internal server error',
        ...(isDev && { stack: err.stack })
    });
};

export default errorHandler;







