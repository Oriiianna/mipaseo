# Eliminación de Búsqueda Geográfica y Transición a Búsqueda por Barrios

## Resumen
Se ha eliminado completamente la funcionalidad de búsqueda de paseadores por proximidad geográfica (coordenadas GPS). El sistema ahora utiliza exclusivamente búsqueda por barrios de la Ciudad Autónoma de Buenos Aires (CABA). Los paseadores deben indicar obligatoriamente en qué barrio prestan servicio, y los dueños de mascotas pueden filtrar paseadores únicamente por barrio.

## Cambios Realizados

### Backend

#### 1. Modelo de Usuario (`server/src/models/User.js`)
- ✅ Agregado campo `neighborhood` obligatorio para paseadores
- ✅ Campo incluye validación con enum de los 48 barrios de CABA
- ✅ Agregado índice en el campo `neighborhood` para optimizar búsquedas
- ✅ **ELIMINADO** campo `coords` (coordenadas geoespaciales)
- ✅ **ELIMINADO** campo `serviceAreaKm` (radio de servicio)
- ✅ **ELIMINADO** índice geoespacial `2dsphere`

#### 2. Constantes (`server/src/utils/constants.js`)
- ✅ Creado archivo con la lista completa de barrios de CABA
- Lista de 48 barrios: Agronomía, Almagro, Balvanera, Barracas, Belgrano, Boedo, Caballito, etc.

#### 3. Validaciones (`server/src/utils/validation.js`)
- ✅ Actualizado `registerSchema` para incluir validación de `neighborhood`
- ✅ Campo `neighborhood` es obligatorio para paseadores (WALKER)
- ✅ Actualizado `updateProfileSchema` para permitir edición del barrio
- ✅ Creado `searchWalkersByNeighborhoodSchema` para búsqueda por barrio
- ✅ **ELIMINADO** `coordsSchema` y `searchWalkersSchema`
- ✅ **ELIMINADO** validaciones de `coords` y `serviceAreaKm`

#### 4. Rutas de Usuarios (`server/src/routes/users.js`)
- ✅ Agregado endpoint `GET /users/by-neighborhood` para buscar paseadores por barrio
- ✅ Endpoint devuelve lista de paseadores con sus ratings y reseñas
- ✅ Actualizado endpoint `PATCH /users/me` para permitir edición del barrio
- ✅ **ELIMINADO** endpoint `GET /users/near` (búsqueda geográfica)

#### 5. Rutas de Autenticación (`server/src/routes/auth.js`)
- ✅ **ELIMINADO** procesamiento de coordenadas en registro de usuarios
- ✅ Registro simplificado sin conversión de coordenadas geoespaciales

#### 6. Script de Seed (`server/src/scripts/seed.js`)
- ✅ **ELIMINADO** coordenadas de datos de prueba
- ✅ **ELIMINADO** campo `serviceAreaKm` de paseadores de prueba

### Frontend

#### 1. Constantes (`client/src/utils/constants.js`)
- ✅ Creado archivo con la lista de barrios de CABA (igual que backend)
- Facilita la reutilización en múltiples componentes

#### 2. Servicio de Paseadores (`client/src/services/walkers.js`)
- ✅ Agregado método `searchByNeighborhood(neighborhood)`
- ✅ **ELIMINADO** método `searchNearby` (búsqueda por proximidad)

#### 3. Formulario de Registro (`client/src/pages/Register.jsx`)
- ✅ Agregado selector de barrio obligatorio para paseadores
- ✅ Selector muestra los 48 barrios de CABA
- ✅ Validación de campo requerido
- ✅ **ELIMINADO** campo `serviceAreaKm` (radio de servicio)
- ✅ **ELIMINADO** envío de coordenadas en el registro

#### 4. Búsqueda de Paseadores (`client/src/pages/owner/BuscarPaseadores.jsx`)
- ✅ Reemplazado filtro de radio de búsqueda por selector de barrio
- ✅ Se muestra el barrio del paseador en lugar de la distancia
- ✅ **ELIMINADO** mostrar radio de servicio (`serviceAreaKm`)
- ✅ Mensaje informativo cuando no se ha seleccionado barrio
- ✅ Mensaje cuando no hay paseadores en el barrio seleccionado

#### 5. Perfil del Paseador (`client/src/pages/walker/MiPerfil.jsx`)
- ✅ Implementado formulario completo de edición de perfil
- ✅ Incluye selector de barrio editable
- ✅ **ELIMINADO** campo de radio de servicio (`serviceAreaKm`)
- ✅ Modo de visualización y edición
- ✅ Validaciones en todos los campos
- ✅ Feedback visual con toasts

## Flujo de Uso

### Para Paseadores:
1. Al registrarse, deben seleccionar obligatoriamente su barrio de servicio
2. Pueden editar su barrio desde "Mi Perfil"
3. El barrio aparece en su perfil público

### Para Dueños de Mascotas:
1. Acceden a "Buscar Paseadores"
2. Seleccionan el barrio donde buscan servicio
3. Ven lista de paseadores que operan en ese barrio
4. Cada paseador muestra su barrio, experiencia y rating

## Barrios de CABA Incluidos (48)
Agronomía, Almagro, Balvanera, Barracas, Belgrano, Boedo, Caballito, Chacarita, Coghlan, Colegiales, Constitución, Flores, Floresta, La Boca, La Paternal, Liniers, Mataderos, Monte Castro, Monserrat, Nueva Pompeya, Núñez, Palermo, Parque Avellaneda, Parque Chacabuco, Parque Chas, Parque Patricios, Puerto Madero, Recoleta, Retiro, Saavedra, San Cristóbal, San Nicolás, San Telmo, Vélez Sarsfield, Versalles, Villa Crespo, Villa del Parque, Villa Devoto, Villa Gral. Mitre, Villa Lugano, Villa Luro, Villa Ortúzar, Villa Pueyrredón, Villa Real, Villa Riachuelo, Villa Santa Rita, Villa Soldati, Villa Urquiza.

## Cambios Eliminados (Breaking Changes)

### Backend
- ❌ Endpoint `GET /api/v1/users/near` eliminado completamente
- ❌ Campo `coords` eliminado del modelo `User`
- ❌ Campo `serviceAreaKm` eliminado del modelo `User`
- ❌ Índice geoespacial `2dsphere` eliminado
- ❌ Validación `coordsSchema` eliminada
- ❌ Validación `searchWalkersSchema` eliminada

### Frontend
- ❌ Método `searchNearby()` eliminado del servicio de paseadores
- ❌ Campo de radio de servicio eliminado del formulario de registro
- ❌ Campo de radio de servicio eliminado del perfil del paseador
- ❌ Envío de coordenadas eliminado del registro

## Migración Necesaria

### Base de Datos
Para eliminar campos obsoletos de usuarios existentes en MongoDB:
```javascript
db.users.updateMany(
  {},
  {
    $unset: {
      coords: "",
      serviceAreaKm: ""
    }
  }
)
```

### Aplicación
1. La base de datos requiere una migración para eliminar campos obsoletos
2. Los usuarios registrados antes del cambio ya deben tener el campo `neighborhood`
3. Ejecutar el script de seed actualizado para datos de prueba limpios

## Notas Técnicas
- La búsqueda ahora es exclusivamente por barrios de CABA
- Los índices de base de datos optimizan las búsquedas por barrio
- Las validaciones en backend previenen datos inválidos
- No hay compatibilidad con versiones anteriores que usaban coordenadas

