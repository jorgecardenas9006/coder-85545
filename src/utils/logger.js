import winston from 'winston';

const customLevels = {
    levels: {
        fatal: 0,
        error: 1,
        warning: 2,
        info: 3,
        http: 4,
        debug: 5
    },
    colors: {
        fatal: 'red',
        error: 'red',
        warning: 'yellow',
        info: 'green',
        http: 'magenta',
        debug: 'blue'
    }
};

winston.addColors(customLevels.colors);

const devFormat = winston.format.combine(
    winston.format.colorize(),
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(({ timestamp, level, message, ...meta }) => {
        const metaStr = Object.keys(meta).length ? JSON.stringify(meta) : '';
        return `[${timestamp}] ${level}: ${message} ${metaStr}`;
    })
);

const prodFormat = winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
);

const isDev = process.env.NODE_ENV !== 'production';

const transports = [
    new winston.transports.Console({
        level: isDev ? 'debug' : 'info'
    })
];

// En producción, guardar errores en archivo
if (!isDev) {
    transports.push(
        new winston.transports.File({ 
            filename: 'logs/errors.log', 
            level: 'error' 
        }),
        new winston.transports.File({ 
            filename: 'logs/combined.log' 
        })
    );
}

const logger = winston.createLogger({
    levels: customLevels.levels,
    format: isDev ? devFormat : prodFormat,
    transports
});

// Middleware para loguear requests HTTP
export const httpLogger = (req, res, next) => {
    const start = Date.now();
    
    res.on('finish', () => {
        const duration = Date.now() - start;
        const logData = {
            method: req.method,
            url: req.originalUrl,
            status: res.statusCode,
            duration: `${duration}ms`
        };
        
        if (res.statusCode >= 400) {
            logger.error('HTTP Request', logData);
        } else {
            logger.http('HTTP Request', logData);
        }
    });
    
    next();
};

export default logger;



