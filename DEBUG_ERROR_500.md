# 🐛 Debugging Error 500 al subir fotos

## Pasos para identificar el error:

### 1. Ver logs del servidor

En la terminal donde ejecutaste `npm run dev`, deberías ver algo como:

```
Creando mascota...
Datos validados: { name: 'Max', breed: 'Labrador', ... }
Archivo subido: pet-1234567890-123456789.jpg
```

O si hay un error:
```
Error creando mascota: [descripción del error]
Stack: [stack trace]
```

### 2. Ver logs del navegador

Abre la consola del navegador (F12 → Console) y busca:
- Errores en rojo
- La respuesta del servidor
- El status code exacto

### 3. Posibles causas del error:

#### A) Validación fallando
**Síntoma:** El error ocurre antes de llegar al endpoint
**Solución:** Revisar que los datos enviados coincidan con el schema

#### B) MongoDB no conectado
**Síntoma:** Error "Cannot read properties of null"
**Solución:** Verificar que MongoDB esté corriendo

#### C) Permisos de carpeta uploads
**Síntoma:** Error "EACCES" o "EPERM"
**Solución:** Verificar permisos de la carpeta

#### D) Tamaño de archivo excedido
**Síntoma:** Error "File too large"
**Solución:** El límite es 5MB

### 4. Test manual con curl

Puedes probar el endpoint directamente:

```bash
curl -X POST http://localhost:4000/api/v1/pets \
  -H "Authorization: Bearer TU_TOKEN" \
  -F "name=Test" \
  -F "breed=Labrador" \
  -F "age=3" \
  -F "weightKg=25" \
  -F "routine={\"walkTimes\":[\"08:00\"],\"feedingNotes\":\"\",\"specialCare\":\"\"}" \
  -F "preferences={\"sociable\":true,\"needsMuzzle\":false,\"soloWalks\":false}" \
  -F "photo=@ruta/a/tu/foto.jpg"
```

### 5. Verificar estructura de datos

El FormData debe enviar:
- `name`: string
- `breed`: string
- `age`: number (como string "3")
- `weightKg`: number (como string "25.5")
- `routine`: JSON string
- `preferences`: JSON string
- `photo`: archivo (opcional)

## 🔍 Checklist de verificación:

- [ ] MongoDB está corriendo
- [ ] Servidor está corriendo en puerto 4000
- [ ] Carpeta `server/uploads` existe
- [ ] Usuario está autenticado (tiene token)
- [ ] Usuario tiene rol OWNER
- [ ] Foto es menor a 5MB
- [ ] Foto es formato válido (jpg, png, webp)

## 📝 Información a compartir:

Cuando pidas ayuda, comparte:

1. **Logs del servidor** (terminal donde corre npm run dev)
2. **Logs del navegador** (F12 → Console)
3. **Request completo** (F12 → Network → clic en la petición → Headers y Payload)
4. **Response del servidor** (F12 → Network → clic en la petición → Response)

## 🚀 Solución temporal:

Si el error persiste, puedes probar:

1. Crear mascota SIN foto primero
2. Luego usar el endpoint `/api/v1/pets/:id/photo` para subir la foto

Esto separa la validación de los datos de la subida de la foto.

