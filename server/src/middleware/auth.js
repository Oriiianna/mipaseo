import { verifyAccessToken } from '../utils/jwt.js'
import { User } from '../models/index.js' /*importa el modelo de usuario*/

export const authenticate = async (req, res, next) => { /*verifica si el usuario está autenticado*/
  try {
    const authHeader = req.headers.authorization /*obtiene el token de acceso del encabezado de la solicitud*/

    if (!authHeader || !authHeader.startsWith('Bearer ')) { /*estándar para enviar tokens de autenticación. con bearer se envía el token de acceso*/
      return res.status(401).json({
        error: 'Token de acceso requerido' /*mensaje de error*/
      })
    }

    const token = authHeader.substring(7)
    const decoded = verifyAccessToken(token)/*verifica el token de acceso*/

    const user = await User.findById(decoded.userId).select('-passwordHash -refreshTokens')

    if (!user || !user.isActive) {
      return res.status(401).json({
        error: 'Usuario no encontrado o inactivo'
      })
    }

    req.user = user
    next()
  } catch (error) {
    return res.status(401).json({
      error: 'Token inválido o expirado'
    })
  }
}

export const authorize = (...roles) => { /*verifica si el usuario tiene los permisos necesarios*/
  return (req, res, next) => {
    if (!req.user) { /*si no hay usuario, se retorna un error 401*/
      return res.status(401).json({
        error: 'Autenticación requerida'
      })
    }

    if (!roles.includes(req.user.role)) { /*si el usuario no tiene los permisos necesarios, se retorna un error 403*/
      return res.status(403).json({
        error: 'No tienes permisos para realizar esta acción'
      })
    }

    next()
  }
}

export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7)
      const decoded = verifyAccessToken(token)
      const user = await User.findById(decoded.userId).select('-passwordHash -refreshTokens')

      if (user && user.isActive) {
        req.user = user
      }
    }

    next()
  } catch (error) {
    // Continúa sin usuario autenticado
    next()
  }
}