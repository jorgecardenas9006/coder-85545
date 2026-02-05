# 🐾 AdoptMe API

API REST para gestión de adopción de mascotas construida con Node.js, Express y MongoDB.

## 📋 Tabla de Contenidos

- [Tecnologías](#-tecnologías)
- [Instalación](#-instalación)
- [Uso con Docker](#-uso-con-docker)
- [Variables de Entorno](#-variables-de-entorno)
- [Endpoints](#-endpoints)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Testing](#-testing)

## 🛠 Tecnologías

| Tecnología | Versión | Descripción |
|------------|---------|-------------|
| Node.js | 22 | Runtime de JavaScript |
| Express | 4.18 | Framework web |
| MongoDB | 6 | Base de datos NoSQL |
| Mongoose | 6.7 | ODM para MongoDB |
| Winston | 3.11 | Logger |
| JWT | 9.0 | Autenticación |
| Bcrypt | 5.1 | Encriptación de contraseñas |
| Docker | - | Containerización |

## 🚀 Instalación

### Requisitos previos

- Node.js 18+
- MongoDB 6+ (local o Docker)
- Docker y Docker Compose (opcional)

### Instalación local

```bash
# Clonar el repositorio
git clone https://github.com/jorgecardenas9006/coder-85545.git
cd coder-85545

# Instalar dependencias
npm install

# Configurar variables de entorno
export MONGO_URL=mongodb://localhost:27017/adoptme

# Ejecutar en desarrollo
npm run dev

# Ejecutar en producción
npm start
```

## 🐳 Uso con Docker

```bash
# Construir y levantar servicios
docker-compose up --build

# Levantar en background
docker-compose up -d

# Ver logs
docker-compose logs -f app

# Detener servicios
docker-compose down

# Detener y eliminar volúmenes
docker-compose down -v
```

La API estará disponible en `http://localhost:8080`

## ⚙️ Variables de Entorno

| Variable | Default | Descripción |
|----------|---------|-------------|
| `PORT` | `8080` | Puerto del servidor |
| `MONGO_URL` | `mongodb://localhost:27017/adoptme` | URL de conexión a MongoDB |
| `NODE_ENV` | `development` | Entorno (`development` / `production`) |

## 📡 Endpoints

### Users

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/users` | Obtener todos los usuarios |
| `GET` | `/api/users/:uid` | Obtener usuario por ID |
| `PUT` | `/api/users/:uid` | Actualizar usuario |
| `DELETE` | `/api/users/:uid` | Eliminar usuario |

### Pets

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/pets` | Obtener todas las mascotas |
| `POST` | `/api/pets` | Crear mascota |
| `POST` | `/api/pets/withimage` | Crear mascota con imagen |
| `PUT` | `/api/pets/:pid` | Actualizar mascota |
| `DELETE` | `/api/pets/:pid` | Eliminar mascota |

### Adoptions

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/adoptions` | Obtener todas las adopciones |
| `GET` | `/api/adoptions/:aid` | Obtener adopción por ID |
| `POST` | `/api/adoptions/:uid/:pid` | Crear adopción (usuario adopta mascota) |

### Sessions

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/api/sessions/register` | Registrar usuario |
| `POST` | `/api/sessions/login` | Iniciar sesión |

### Mocks (Testing)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/mocks/mockingpets?count=N` | Generar N mascotas mock (default: 100) |
| `GET` | `/api/mocks/mockingusers?count=N` | Generar N usuarios mock (default: 50) |
| `POST` | `/api/mocks/generateData` | Insertar datos mock en BD |

#### Ejemplo de uso de Mocks

```bash
# Generar 50 usuarios mock (sin insertar en BD)
curl http://localhost:8080/api/mocks/mockingusers

# Generar 10 usuarios mock
curl "http://localhost:8080/api/mocks/mockingusers?count=10"

# Generar 100 mascotas mock
curl http://localhost:8080/api/mocks/mockingpets

# Insertar datos en BD
curl -X POST http://localhost:8080/api/mocks/generateData \
  -H "Content-Type: application/json" \
  -d '{"users": 5, "pets": 10}'
```

### Formato de respuestas

**Éxito:**
```json
{
  "status": "success",
  "payload": { ... }
}
```

**Error:**
```json
{
  "status": "error",
  "error": "Mensaje de error",
  "type": "NOT_FOUND",
  "details": { ... }
}
```

### Tipos de errores

| Tipo | HTTP Status | Descripción |
|------|-------------|-------------|
| `NOT_FOUND` | 404 | Recurso no encontrado |
| `INVALID_PARAMS` | 400 | Parámetros inválidos |
| `UNAUTHORIZED` | 401 | No autenticado |
| `FORBIDDEN` | 403 | Sin permisos |
| `DATABASE_ERROR` | 500 | Error de base de datos |

## 📁 Estructura del Proyecto

```
src/
├── app.js                 # Entry point
├── controllers/           # Controladores de rutas
│   ├── adoptions.controller.js
│   ├── pets.controller.js
│   ├── sessions.controller.js
│   └── users.controller.js
├── dao/                   # Data Access Objects
│   ├── models/            # Esquemas de Mongoose
│   │   ├── Adoption.js
│   │   ├── Pet.js
│   │   └── User.js
│   ├── Adoption.js
│   ├── Pets.dao.js
│   └── Users.dao.js
├── dto/                   # Data Transfer Objects
│   ├── Pet.dto.js
│   └── User.dto.js
├── middlewares/           # Middlewares
│   ├── asyncHandler.js    # Wrapper para async/await
│   └── errorHandler.js    # Manejo centralizado de errores
├── mocks/                 # Generadores de datos mock
│   └── mocking.js
├── repository/            # Patrón Repository
│   ├── AdoptionRepository.js
│   ├── GenericRepository.js
│   ├── PetRepository.js
│   └── UserRepository.js
├── routes/                # Rutas de la API
│   ├── adoption.router.js
│   ├── mocks.router.js
│   ├── pets.router.js
│   ├── sessions.router.js
│   └── users.router.js
├── services/              # Capa de servicios
│   └── index.js
├── utils/                 # Utilidades
│   ├── index.js
│   ├── logger.js          # Configuración de Winston
│   └── uploader.js        # Configuración de Multer
└── public/                # Archivos estáticos
    └── img/
```

## 🧪 Testing

```bash
# Ejecutar tests
npm test
```

## 📝 Logging

El sistema utiliza Winston para logging con los siguientes niveles:

| Nivel | Color | Uso |
|-------|-------|-----|
| `fatal` | 🔴 Rojo | Errores críticos |
| `error` | 🔴 Rojo | Errores |
| `warning` | 🟡 Amarillo | Advertencias |
| `info` | 🟢 Verde | Información general |
| `http` | 🟣 Magenta | Requests HTTP |
| `debug` | 🔵 Azul | Debug (solo en desarrollo) |

En producción, los logs se guardan en:
- `logs/errors.log` - Solo errores
- `logs/combined.log` - Todos los logs

## 👤 Autor

Jorge Cárdenas

## 📄 Licencia

ISC




