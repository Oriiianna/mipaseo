# Script de configuración para MiPaseo
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "  Configuración de MiPaseo" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Crear archivo .env en el servidor
$envPath = "server\.env"
$envContent = @"
# Puerto del servidor
PORT=4000

# URL de MongoDB
MONGO_URI=mongodb://localhost:27017/mipaseo

# Secretos JWT
JWT_ACCESS_SECRET=mipaseo_secret_key_2024_desarrollo_no_usar_en_produccion
JWT_REFRESH_SECRET=mipaseo_refresh_secret_key_2024_desarrollo_no_usar_en_produccion

# Origen del cliente (para CORS)
CLIENT_ORIGIN=http://localhost:5173

# Entorno
NODE_ENV=development
"@

Write-Host "📝 Creando archivo .env..." -ForegroundColor Yellow
$envContent | Out-File -FilePath $envPath -Encoding UTF8
Write-Host "✅ Archivo .env creado" -ForegroundColor Green
Write-Host ""

# Verificar si MongoDB está corriendo
Write-Host "🔍 Verificando MongoDB..." -ForegroundColor Yellow
$mongoService = Get-Service -Name "MongoDB" -ErrorAction SilentlyContinue

if ($mongoService) {
    if ($mongoService.Status -eq "Running") {
        Write-Host "✅ MongoDB está corriendo" -ForegroundColor Green
    } else {
        Write-Host "⚠️  MongoDB está instalado pero no está corriendo" -ForegroundColor Yellow
        Write-Host "   Intentando iniciar MongoDB..." -ForegroundColor Yellow
        try {
            Start-Service -Name "MongoDB"
            Write-Host "✅ MongoDB iniciado correctamente" -ForegroundColor Green
        } catch {
            Write-Host "❌ No se pudo iniciar MongoDB automáticamente" -ForegroundColor Red
            Write-Host "   Por favor, inicia MongoDB manualmente o usa MongoDB Atlas" -ForegroundColor Yellow
        }
    }
} else {
    Write-Host "⚠️  MongoDB no está instalado como servicio" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Opciones:" -ForegroundColor Cyan
    Write-Host "1. Instala MongoDB: https://www.mongodb.com/try/download/community" -ForegroundColor White
    Write-Host "2. Usa Docker: docker run -d -p 27017:27017 --name mongodb mongo" -ForegroundColor White
    Write-Host "3. Usa MongoDB Atlas (gratis): https://www.mongodb.com/cloud/atlas" -ForegroundColor White
}

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "  Configuración completada" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Próximos pasos:" -ForegroundColor Yellow
Write-Host "1. cd server" -ForegroundColor White
Write-Host "2. npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "3. En otra terminal:" -ForegroundColor White
Write-Host "   cd client" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor White
Write-Host ""

