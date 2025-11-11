# 🐕 MiPaseo - Plataforma de Paseo de Mascotas

Una aplicación completa para conectar dueños de mascotas con paseadores profesionales, construida con React, Node.js, Express y MongoDB.

## 📋 Tabla de Contenidos

- [Características](#características)
- [Stack Tecnológico](#stack-tecnológico)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Uso](#uso)
- [API Endpoints](#api-endpoints)
- [Credenciales de Prueba](#credenciales-de-prueba)
- [Diagrama de Modelos](#diagrama-de-modelos)
- [Flujo de la Aplicación](#flujo-de-la-aplicación)

## ✨ Características

### Para Dueños de Mascotas
- ✅ Registro de mascotas con fotos y detalles
- ✅ Búsqueda de paseadores por barrio (CABA)
- ✅ Solicitudes de paseo programadas
- ✅ Sistema de reseñas y calificaciones
- ✅ Gestión de rutinas y preferencias de mascotas

### Para Paseadores
- ✅ Perfil profesional con experiencia y barrio de servicio
- ✅ Gestión de solicitudes de paseo
- ✅ Sistema de aceptación/rechazo de solicitudes
- ✅ Historial de paseos completados
- ✅ Reseñas y calificaciones recibidas

### Características Técnicas
- 🔐 Autenticación JWT con refresh tokens
- 🗄️ Base de datos MongoDB con Mongoose
- 📱 Interfaz responsive con Tailwind CSS
- 🔄 Estado global con React Query
- 📁 Subida de imágenes con Multer
- 🛡️ Validación con Zod
- 🔒 Seguridad con Helmet, CORS y rate limiting

## 🛠️ Stack Tecnológico

### Backend
- **Node.js** + **Express** - Servidor y API REST
- **MongoDB** + **Mongoose** - Base de datos y ODM
- **JWT** - Autenticación y autorización
- **Multer** - Subida de archivos
- **Zod** - Validación de datos
- **bcryptjs** - Hash de contraseñas

### Frontend
- **React** + **Vite** - Interfaz de usuario
- **React Router** - Navegación
- **Tailwind CSS** - Estilos
- **React Query** - Gestión de estado del servidor
- **React Hook Form** - Manejo de formularios
- **Axios** - Cliente HTTP

### Herramientas
- **ESLint** + **Prettier** - Calidad de código
- **Concurrently** - Ejecución paralela de scripts

## 📁 Estructura del Proyecto

```
MiPaseo/
├── server/                 # Backend (Node.js + Express)
│   ├── src/
│   │   ├── models/        # Modelos de Mongoose
│   │   ├── routes/        # Rutas de la API
│   │   ├── middleware/    # Middlewares personalizados
│   │   ├── utils/         # Utilidades y validaciones
│   │   ├── scripts/       # Scripts (seed, etc.)
│   │   └── index.js       # Punto de entrada del servidor
│   ├── uploads/           # Archivos subidos
│   └── package.json
├── client/                # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/    # Componentes reutilizables
│   │   ├── pages/         # Páginas de la aplicación
│   │   ├── services/      # Servicios de API
│   │   ├── context/       # Contextos de React
│   │   └── utils/         # Utilidades del frontend
│   └── package.json
├── package.json           # Scripts del monorepo
└── README.md
```

## 📋 Requisitos Previos

- **Node.js** v18 o superior
- **MongoDB** v5 o superior (local o Atlas)
- **npm** v8 o superior

## 🚀 Instalación

1. **Clonar el repositorio:**
```bash
git clone <repositorio-url>
cd MiPaseo
```

2. **Instalar dependencias:**
```bash
npm run install-all
```

3. **Configurar variables de entorno:**

**Servidor** (`server/.env`):
```env
MONGO_URI=mongodb://localhost:27017/mipaseo
JWT_ACCESS_SECRET=dev_access_secret_very_long_and_secure
JWT_REFRESH_SECRET=dev_refresh_secret_very_long_and_secure
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

**Cliente** (`client/.env`):
```env
VITE_API_BASE=http://localhost:4000/api/v1
```

4. **Inicializar la base de datos:**
```bash
npm run seed
```

## ▶️ Uso

### Desarrollo
```bash
# Ejecutar ambos (servidor + cliente) en paralelo
npm run dev

# O ejecutar individualmente:
npm run dev:server  # Solo servidor (puerto 4000)
npm run dev:client  # Solo cliente (puerto 5173)
```

### Producción
```bash
# Construir cliente
npm --prefix client run build

# Ejecutar servidor
npm --prefix server start
```

### Otros comandos útiles
```bash
# Linter
npm run lint

# Reinicializar datos
npm run seed
```

## 🔗 API Endpoints

### Autenticación (`/api/v1/auth`)
- `POST /register` - Registro de usuario
- `POST /login` - Inicio de sesión
- `POST /refresh` - Renovar tokens
- `GET /me` - Perfil del usuario autenticado
- `POST /logout` - Cerrar sesión

### Usuarios y Paseadores (`/api/v1/users`)
- `GET /by-neighborhood?neighborhood=` - Buscar paseadores por barrio
- `GET /:id` - Perfil público de paseador
- `PATCH /me` - Actualizar perfil propio
- `POST /me/avatar` - Subir avatar
- `GET /:id/reviews` - Reseñas de un paseador

### Mascotas (`/api/v1/pets`) - Solo OWNER
- `GET /` - Listar mascotas del dueño
- `POST /` - Crear mascota
- `GET /:id` - Detalle de mascota
- `PATCH /:id` - Actualizar mascota
- `DELETE /:id` - Eliminar mascota (soft delete)
- `POST /:id/photo` - Subir foto de mascota

### Solicitudes de Paseo (`/api/v1/walk-requests`)
- `POST /` - Crear solicitud (OWNER)
- `GET /mine` - Mis solicitudes
- `GET /:id` - Detalle de solicitud
- `PATCH /:id/accept` - Aceptar solicitud (WALKER)
- `PATCH /:id/reject` - Rechazar solicitud (WALKER)
- `PATCH /:id/complete` - Completar paseo (WALKER)
- `PATCH /:id/cancel` - Cancelar solicitud (OWNER)

### Reseñas (`/api/v1/reviews`)
- `POST /` - Crear reseña (OWNER)
- `GET /mine` - Mis reseñas
- `GET /pending` - Reseñas pendientes (OWNER)
- `GET /:id` - Detalle de reseña
- `GET /walker/:walkerId/stats` - Estadísticas de paseador

## 🔑 Credenciales de Prueba

### Dueños
- **Email:** ana.garcia@email.com | **Password:** password123
- **Email:** carlos.lopez@email.com | **Password:** password123
- **Email:** maria.rodriguez@email.com | **Password:** password123

### Paseadores
- **Email:** pedro.martinez@email.com | **Password:** password123
- **Email:** laura.sanchez@email.com | **Password:** password123
- **Email:** javier.torres@email.com | **Password:** password123

## 📊 Diagrama de Modelos

```
User (Usuario)
├── role: OWNER | WALKER
├── name, email, phone, passwordHash, address
├── (WALKER) experienceYears, bio, neighborhood, avatarUrl
└── refreshTokens[]

Pet (Mascota)
├── ownerId → User
├── name, breed, age, weightKg, photoUrl
├── routine: { walkTimes[], feedingNotes, specialCare }
└── preferences: { sociable, needsMuzzle, soloWalks }

WalkRequest (Solicitud de Paseo)
├── ownerId → User, walkerId → User, petId → Pet
├── scheduledAt, durationMin, notes
├── status: PENDING | ACCEPTED | REJECTED | COMPLETED | CANCELLED
└── timestamps de transiciones

Review (Reseña)
├── walkRequestId → WalkRequest (único)
├── ownerId → User, walkerId → User
├── rating (1-5), comment
└── createdAt
```

## 🔄 Flujo de la Aplicación

### Flujo Principal de Uso

1. **Registro**
   - Dueño o Paseador se registra con sus datos
   - Se valida información y se crean tokens JWT

2. **Configuración de Perfil**
   - **Dueño:** Agrega mascotas con fotos y preferencias
   - **Paseador:** Completa perfil con experiencia y barrio de servicio

3. **Búsqueda y Solicitud**
   - Dueño busca paseadores por barrio de CABA
   - Revisa perfiles, reseñas y calificaciones
   - Crea solicitud de paseo seleccionando mascota, fecha/hora y duración

4. **Gestión de Solicitudes**
   - Paseador recibe notificación de nueva solicitud
   - Revisa información de la mascota y dueño
   - Acepta o rechaza la solicitud con notas opcionales

5. **Ejecución del Paseo**
   - Paseador marca el paseo como completado
   - Puede agregar notas sobre el paseo realizado

6. **Reseña y Calificación**
   - Dueño puede escribir reseña y calificar al paseador
   - Las reseñas se muestran en el perfil público del paseador

### Estados de Solicitud de Paseo

```
PENDING → ACCEPTED → COMPLETED
    ↓         ↓         ↓
REJECTED  CANCELLED   [Review]
```

### Búsqueda por Barrio

La aplicación permite buscar paseadores por barrios de CABA:
- Filtrado por los 48 barrios de la Ciudad Autónoma de Buenos Aires
- Los paseadores especifican su barrio de servicio al registrarse
- Búsqueda optimizada con índices en MongoDB

### Seguridad y Validación

- **Autenticación:** JWT con access/refresh tokens
- **Autorización:** Middlewares que verifican roles (OWNER/WALKER)
- **Validación:** Esquemas Zod para todos los endpoints
- **Seguridad:** CORS, Helmet, rate limiting, hash de contraseñas

### Subida de Archivos

- Fotos de mascotas y avatares se almacenan localmente
- Validación de tipos de archivo (JPEG, PNG, WebP)
- Límite de tamaño (5MB)
- URLs servidas desde `/uploads/`

---

## 🧪 Flujo de Prueba Recomendado

1. **Registrarse como Dueño** → Crear mascotas → Buscar paseadores
2. **Crear solicitud de paseo** → Usar credenciales de paseador para aceptar
3. **Completar paseo** → Volver como dueño → Crear reseña

---

¡Disfruta explorando MiPaseo! 🐾

Para reportar problemas o sugerir mejoras, crea un issue en el repositorio.# mipaseo
