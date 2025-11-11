# Configuración del Servidor

## Problema: No puedes iniciar sesión después de registrarte

**Causa:** MongoDB no está corriendo o no está configurado correctamente.

## Solución

### Paso 1: Crear archivo .env

Crea un archivo llamado `.env` en la carpeta `server` con el siguiente contenido:

```env
# Puerto del servidor
PORT=4000

# URL de MongoDB
MONGO_URI=mongodb://localhost:27017/mipaseo

# Secretos JWT
JWT_ACCESS_SECRET=tu_secreto_super_seguro_para_access_token_cambiar_en_produccion
JWT_REFRESH_SECRET=tu_secreto_super_seguro_para_refresh_token_cambiar_en_produccion

# Origen del cliente (para CORS)
CLIENT_ORIGIN=http://localhost:5173

# Entorno
NODE_ENV=development
```

### Paso 2: Iniciar MongoDB

Tienes 3 opciones:

#### Opción 1: MongoDB instalado localmente (Windows)
1. Abre el **Administrador de Servicios de Windows**
2. Busca el servicio "MongoDB"
3. Haz clic derecho y selecciona "Iniciar"

O desde PowerShell como administrador:
```powershell
net start MongoDB
```

#### Opción 2: Usar Docker
```bash
docker run -d -p 27017:27017 --name mongodb mongo
```

#### Opción 3: MongoDB Atlas (Nube - Gratis)
1. Ve a https://www.mongodb.com/cloud/atlas/register
2. Crea una cuenta gratuita
3. Crea un cluster gratuito
4. Obtén tu connection string
5. En el archivo `.env`, cambia `MONGO_URI` a:
```env
MONGO_URI=mongodb+srv://usuario:password@cluster.mongodb.net/mipaseo
```

### Paso 3: Reiniciar el servidor

```bash
cd server
npm run dev
```

## Verificar que funciona

Si MongoDB está conectado correctamente, deberías ver en la consola:
```
✅ Conectado a MongoDB
🚀 Servidor corriendo en puerto 4000
```

## Usuario creado

Email: pablodybel@gmail.com

Una vez que MongoDB esté corriendo, podrás iniciar sesión con este usuario.

