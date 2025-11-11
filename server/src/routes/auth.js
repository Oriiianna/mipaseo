import express from 'express'
import { User } from '../models/index.js'
import { generateTokenPair, verifyRefreshToken } from '../utils/jwt.js'
import { validate, registerSchema, loginSchema, refreshTokenSchema } from '../utils/validation.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

// Registro de usuario
router.post('/register', validate(registerSchema), async (req, res) => {
  try {
    const { password, ...userData } = req.validatedData

    // Verificar si el email ya existe
    const existingUser = await User.findOne({ email: userData.email })
    if (existingUser) {
      return res.status(400).json({
        error: 'Ya existe un usuario con este email'
      })
    }

    // Crear nuevo usuario
    const user = new User(userData)

    await user.hashPassword(password)
    await user.save()

    // Generar tokens
    const { accessToken, refreshToken } = generateTokenPair(user._id, user.role)

    // Guardar refresh token
    user.refreshTokens.push({ token: refreshToken })
    await user.save()

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      user: user.getPublicProfile(),
      tokens: {
        accessToken,
        refreshToken
      }
    })
  } catch (error) {
    console.error('Error en registro:', error)
    res.status(500).json({
      error: 'Error interno del servidor'
    })
  }
})

// Login
router.post('/login', validate(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.validatedData

    // Buscar usuario
    const user = await User.findOne({ email, isActive: true })
    if (!user) {
      return res.status(401).json({
        error: 'Credenciales inválidas'
      })
    }

    // Verificar password
    const isValidPassword = await user.verifyPassword(password)
    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Credenciales inválidas'
      })
    }

    // Generar tokens
    const { accessToken, refreshToken } = generateTokenPair(user._id, user.role)

    // Limpiar tokens antiguos (mantener solo los últimos 5)
    user.refreshTokens = user.refreshTokens.slice(-4)
    user.refreshTokens.push({ token: refreshToken })
    await user.save()

    res.json({
      message: 'Login exitoso',
      user: user.getPublicProfile(),
      tokens: {
        accessToken,
        refreshToken
      }
    })
  } catch (error) {
    console.error('Error en login:', error)
    res.status(500).json({
      error: 'Error interno del servidor'
    })
  }
})

// Refresh token
router.post('/refresh', validate(refreshTokenSchema), async (req, res) => {
  try {
    const { refreshToken } = req.validatedData

    // Verificar token
    const decoded = verifyRefreshToken(refreshToken)

    // Buscar usuario y verificar que el token existe
    const user = await User.findById(decoded.userId)
    if (!user || !user.isActive) {
      return res.status(401).json({
        error: 'Usuario no encontrado'
      })
    }

    const tokenExists = user.refreshTokens.some(rt => rt.token === refreshToken)
    if (!tokenExists) {
      return res.status(401).json({
        error: 'Refresh token inválido'
      })
    }

    // Generar nuevos tokens
    const { accessToken, refreshToken: newRefreshToken } = generateTokenPair(user._id, user.role)

    // Reemplazar el token anterior
    user.refreshTokens = user.refreshTokens.filter(rt => rt.token !== refreshToken)
    user.refreshTokens.push({ token: newRefreshToken })
    await user.save()

    res.json({
      tokens: {
        accessToken,
        refreshToken: newRefreshToken
      }
    })
  } catch (error) {
    console.error('Error en refresh:', error)
    res.status(401).json({
      error: 'Refresh token inválido o expirado'
    })
  }
})

// Obtener perfil del usuario autenticado
router.get('/me', authenticate, async (req, res) => {
  try {
    res.json({
      user: req.user.getPublicProfile()
    })
  } catch (error) {
    console.error('Error obteniendo perfil:', error)
    res.status(500).json({
      error: 'Error interno del servidor'
    })
  }
})

// Logout
router.post('/logout', authenticate, validate(refreshTokenSchema), async (req, res) => {
  try {
    const { refreshToken } = req.validatedData
    const user = await User.findById(req.user._id)

    if (user) {
      user.refreshTokens = user.refreshTokens.filter(rt => rt.token !== refreshToken)
      await user.save()
    }

    res.json({
      message: 'Logout exitoso'
    })
  } catch (error) {
    console.error('Error en logout:', error)
    res.status(500).json({
      error: 'Error interno del servidor'
    })
  }
})

export default router