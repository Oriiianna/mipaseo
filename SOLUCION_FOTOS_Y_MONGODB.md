# Solución: Error al subir fotos y MongoDB

## 🔴 Problema Actual: "Error interno del servidor"

El error que estás viendo es porque **MongoDB no está corriendo**.

## 📸 ¿Cómo funcionan las fotos?

### Almacenamiento de fotos:
- **Las fotos NO se guardan en MongoDB**
- Las fotos se guardan en el sistema de archivos: `server/uploads/`
- En MongoDB solo se guarda la **ruta** de la foto, ejemplo: `/uploads/pet-1729875432123-123456789.jpg`

### Flujo de subida de fotos:
1. Usuario selecciona una foto en el frontend
2. El frontend envía la foto al backend usando `FormData`
3. El backend (usando `multer`) guarda la foto en `server/uploads/`
4. El backend guarda la ruta en MongoDB
5. El frontend muestra la foto usando la ruta guardada

## ✅ Soluciones Implementadas

### 1. Previsualización de fotos
- ✅ Ahora puedes ver la foto antes de guardar
- ✅ Aparece un mensaje "✓ Nueva foto seleccionada"
- ✅ La foto se muestra en tamaño más grande (128x128px)

### 2. Carpeta uploads
- ✅ Creada automáticamente al iniciar el servidor
- ✅ Tiene `.gitignore` para no subir las imágenes al repositorio
- ✅ Tiene `.gitkeep` para mantener la carpeta en git

### 3. Validación mejorada
- ✅ El servidor ahora parsea correctamente FormData
- ✅ Convierte automáticamente números y objetos JSON

## 🚀 Cómo solucionar el error de MongoDB

### Opción 1: Iniciar MongoDB localmente (si está instalado)

**Windows:**
```powershell
# Como administrador
net start MongoDB
```

O busca "Servicios" en Windows y inicia el servicio "MongoDB"

### Opción 2: Usar MongoDB Atlas (Nube - GRATIS)

1. Ve a https://www.mongodb.com/cloud/atlas/register
2. Crea una cuenta gratuita
3. Crea un cluster gratuito (M0)
4. En "Database Access" crea un usuario con contraseña
5. En "Network Access" agrega tu IP o permite acceso desde cualquier lugar (0.0.0.0/0)
6. Haz clic en "Connect" y copia el connection string
7. En `server/.env` cambia:
```env
MONGO_URI=mongodb+srv://usuario:password@cluster.mongodb.net/mipaseo
```

### Opción 3: Usar Docker

```bash
docker run -d -p 27017:27017 --name mongodb mongo
```

## 📝 Verificar que todo funciona

### 1. Verifica que MongoDB esté corriendo:
```bash
# Debería mostrar que está corriendo
Get-Service -Name "MongoDB"
```

### 2. Inicia el servidor:
```bash
cd server
npm run dev
```

Deberías ver:
```
📁 Carpeta uploads creada (o ya existe)
✅ Conectado a MongoDB
🚀 Servidor corriendo en puerto 4000
```

### 3. Inicia el cliente:
```bash
cd client
npm run dev
```

### 4. Prueba subir una foto:
1. Ve a "Mascotas"
2. Haz clic en "Agregar Mascota"
3. Selecciona una foto
4. Verás la previsualización inmediatamente
5. Completa el formulario
6. Haz clic en "Guardar"
7. ¡Debería funcionar! 🎉

## 🐛 Si sigue sin funcionar

Revisa la consola del servidor (terminal donde corre `npm run dev`) para ver el error específico:

- Si dice "ECONNREFUSED": MongoDB no está corriendo
- Si dice "Cannot find module": Falta instalar dependencias (`npm install`)
- Si dice "ENOENT uploads": La carpeta uploads no existe (reinicia el servidor)

## 📂 Estructura de archivos

```
server/
├── uploads/                    # Aquí se guardan las fotos
│   ├── .gitignore             # Ignora las fotos en git
│   ├── .gitkeep               # Mantiene la carpeta en git
│   └── pet-123456789.jpg      # Fotos subidas
├── src/
│   ├── index.js               # Crea la carpeta uploads automáticamente
│   ├── routes/
│   │   └── pets.js            # Maneja la subida de fotos
│   └── utils/
│       └── validation.js      # Parsea FormData correctamente
```

## 🎯 Resumen

**Para que funcione necesitas:**
1. ✅ MongoDB corriendo
2. ✅ Servidor backend corriendo (`cd server && npm run dev`)
3. ✅ Cliente frontend corriendo (`cd client && npm run dev`)
4. ✅ Carpeta `server/uploads` creada (se crea automáticamente)

**Las fotos se guardan en:**
- 💾 Archivo físico: `server/uploads/pet-123456789.jpg`
- 📝 Ruta en MongoDB: `/uploads/pet-123456789.jpg`
- 🌐 URL accesible: `http://localhost:4000/uploads/pet-123456789.jpg`

