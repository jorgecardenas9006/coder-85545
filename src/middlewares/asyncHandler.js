/**
 * Wrapper para manejar errores en funciones async
 * Evita tener que usar try-catch en cada controlador
 */
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;







