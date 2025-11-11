import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

console.log('🔍 Verificando configuración del servidor...\n')

// 1. Verificar carpeta uploads
const uploadsDir = path.join(__dirname, 'uploads')
if (fs.existsSync(uploadsDir)) {
  console.log('✅ Carpeta uploads existe')
} else {
  console.log('❌ Carpeta uploads NO existe')
  console.log('   Creando carpeta uploads...')
  fs.mkdirSync(uploadsDir, { recursive: true })
  console.log('✅ Carpeta uploads creada')
}

// 2. Verificar archivo .env
const envPath = path.join(__dirname, '.env')
if (fs.existsSync(envPath)) {
  console.log('✅ Archivo .env existe')
  const envContent = fs.readFileSync(envPath, 'utf8')
  if (envContent.includes('MONGO_URI')) {
    console.log('✅ MONGO_URI configurado')
  } else {
    console.log('⚠️  MONGO_URI no encontrado en .env')
  }
} else {
  console.log('❌ Archivo .env NO existe')
  console.log('   Por favor, crea un archivo .env con MONGO_URI')
}

// 3. Verificar node_modules
const nodeModulesDir = path.join(__dirname, 'node_modules')
if (fs.existsSync(nodeModulesDir)) {
  console.log('✅ node_modules existe')
} else {
  console.log('❌ node_modules NO existe')
  console.log('   Ejecuta: npm install')
}

console.log('\n✨ Verificación completada\n')

