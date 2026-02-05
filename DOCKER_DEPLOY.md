# Guía de Despliegue a Docker Hub

## Pasos para construir y subir la imagen

### 1. Construir la imagen localmente

```bash
# Construir la imagen con tu usuario de Docker Hub
docker build -t TU_USUARIO_DOCKERHUB/adoptme-api:latest .

# También puedes agregar un tag con versión
docker build -t TU_USUARIO_DOCKERHUB/adoptme-api:1.0.0 .
```

### 2. Probar la imagen localmente

```bash
# Ejecutar la imagen con MongoDB local
docker run -d \
  -p 8080:8080 \
  -e MONGO_URL=mongodb://host.docker.internal:27017/adoptme \
  --name adoptme-test \
  TU_USUARIO_DOCKERHUB/adoptme-api:latest

# Ver logs
docker logs -f adoptme-test

# Probar la API
curl http://localhost:8080/api/users

# Probar Swagger
# Abre: http://localhost:8080/api-docs

# Detener y eliminar
docker stop adoptme-test
docker rm adoptme-test
```

### 3. Iniciar sesión en Docker Hub

```bash
docker login

# Ingresa tu usuario y contraseña de Docker Hub
```

### 4. Subir la imagen a Docker Hub

```bash
# Subir con tag latest
docker push TU_USUARIO_DOCKERHUB/adoptme-api:latest

# Si creaste una versión específica, súbela también
docker push TU_USUARIO_DOCKERHUB/adoptme-api:1.0.0
```

### 5. Verificar en Docker Hub

1. Ve a https://hub.docker.com
2. Inicia sesión con tu cuenta
3. Verifica que la imagen aparezca en tus repositorios
4. Actualiza la descripción del repositorio si lo deseas

### 6. Actualizar README.md

Una vez subida la imagen, actualiza las secciones del README.md donde dice `TU_USUARIO` con tu usuario real de Docker Hub.

Busca y reemplaza en README.md:
- `TU_USUARIO/adoptme-api` → `tu-usuario-real/adoptme-api`

## Uso con docker-compose

El proyecto ya incluye un `docker-compose.yml` configurado. Para usarlo:

```bash
# Construir y levantar todos los servicios (app + MongoDB)
docker-compose up --build

# Levantar en background
docker-compose up -d

# Ver logs
docker-compose logs -f app

# Detener
docker-compose down

# Detener y eliminar volúmenes (borra datos de MongoDB)
docker-compose down -v
```

## Comandos útiles

```bash
# Ver imágenes locales
docker images

# Ver contenedores corriendo
docker ps

# Ver todos los contenedores
docker ps -a

# Eliminar imagen local
docker rmi TU_USUARIO_DOCKERHUB/adoptme-api:latest

# Limpiar recursos no utilizados
docker system prune -a
```

## Información de la imagen

- **Base:** node:22-alpine
- **Puerto:** 8080
- **Variables de entorno:**
  - `PORT` (default: 8080)
  - `MONGO_URL` (requerido)
- **Workdir:** /app
- **Comando:** `node src/app.js`

## Notas importantes

1. La imagen solo incluye dependencias de producción (`npm ci --only=production`)
2. El `.dockerignore` excluye archivos innecesarios para reducir el tamaño
3. Usa una imagen Alpine para menor tamaño
4. MongoDB debe estar accesible desde el contenedor
5. En desarrollo local, usa `host.docker.internal` para conectar a MongoDB local

## Troubleshooting

### Error de conexión a MongoDB

Si tienes problemas conectando a MongoDB desde el contenedor:

```bash
# En macOS/Windows, usa:
docker run -e MONGO_URL=mongodb://host.docker.internal:27017/adoptme ...

# En Linux, usa:
docker run --network=host -e MONGO_URL=mongodb://localhost:27017/adoptme ...

# O mejor aún, usa docker-compose que ya tiene todo configurado
```

### Ver logs de errores

```bash
docker logs adoptme-test
```

### Entrar al contenedor para debug

```bash
docker exec -it adoptme-test sh
```
