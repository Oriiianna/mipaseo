import express from 'express'
import { User, Pet, WalkRequest, Review } from '../models/index.js'
import { authenticate, authorize } from '../middleware/auth.js'

const router = express.Router()

// Todas las rutas requieren autenticación y rol ADMIN
router.use(authenticate, authorize('ADMIN'))

// ============================================
// DASHBOARD - ESTADÍSTICAS GENERALES
// ============================================

router.get('/dashboard/stats', async (req, res) => {
  try {
    // Usuarios
    const totalUsers = await User.countDocuments({ isActive: true })
    const totalOwners = await User.countDocuments({ role: 'OWNER', isActive: true })
    const totalWalkers = await User.countDocuments({ role: 'WALKER', isActive: true })
    
    // Nuevos usuarios esta semana
    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
    const newUsersThisWeek = await User.countDocuments({
      createdAt: { $gte: oneWeekAgo },
      isActive: true
    })

    // Paseos
    const totalWalkRequests = await WalkRequest.countDocuments()
    const pendingWalks = await WalkRequest.countDocuments({ status: 'PENDING' })
    const acceptedWalks = await WalkRequest.countDocuments({ status: 'ACCEPTED' })
    const completedWalks = await WalkRequest.countDocuments({ status: 'COMPLETED' })
    const cancelledWalks = await WalkRequest.countDocuments({ status: 'CANCELLED' })
    const rejectedWalks = await WalkRequest.countDocuments({ status: 'REJECTED' })

    // Paseos de hoy
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    const walksToday = await WalkRequest.countDocuments({
      scheduledAt: { $gte: today, $lt: tomorrow }
    })

    // Paseos esta semana
    const walksThisWeek = await WalkRequest.countDocuments({
      scheduledAt: { $gte: oneWeekAgo }
    })

    // Rating promedio de la plataforma
    const reviews = await Review.find()
    const averageRating = reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0

    // Mascotas registradas
    const totalPets = await Pet.countDocuments({ isActive: true })

    res.json({
      users: {
        total: totalUsers,
        owners: totalOwners,
        walkers: totalWalkers,
        newThisWeek: newUsersThisWeek
      },
      walkRequests: {
        total: totalWalkRequests,
        pending: pendingWalks,
        accepted: acceptedWalks,
        completed: completedWalks,
        cancelled: cancelledWalks,
        rejected: rejectedWalks,
        today: walksToday,
        thisWeek: walksThisWeek
      },
      platform: {
        averageRating: averageRating.toFixed(2),
        totalReviews: reviews.length,
        totalPets
      }
    })
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error)
    res.status(500).json({
      error: 'Error interno del servidor'
    })
  }
})


// GESTIÓN DE USUARIOS


// Obtener todos los usuarios con filtros
router.get('/users', async (req, res) => {
  try {
    const { role, isActive, search, page = 1, limit = 20 } = req.query
    const skip = (page - 1) * limit

    let query = {}

    // Filtros
    if (role && role !== 'ALL') {
      query.role = role
    }
    if (isActive !== undefined) {
      query.isActive = isActive === 'true'
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ]
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-passwordHash -refreshTokens')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      User.countDocuments(query)
    ])

    // Obtener estadísticas adicionales para cada usuario
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const userObj = user.toObject()

        if (user.role === 'WALKER') {
          // Estadísticas del paseador
          const walkRequests = await WalkRequest.countDocuments({ walkerId: user._id })
          const completedWalks = await WalkRequest.countDocuments({
            walkerId: user._id,
            status: 'COMPLETED'
          })
          const reviews = await Review.find({ walkerId: user._id })
          const avgRating = reviews.length > 0
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            : 0

          userObj.stats = {
            totalWalks: walkRequests,
            completedWalks,
            averageRating: avgRating.toFixed(2),
            totalReviews: reviews.length
          }
        } else if (user.role === 'OWNER') {
          // Estadísticas del dueño
          const pets = await Pet.countDocuments({ ownerId: user._id, isActive: true })
          const walkRequests = await WalkRequest.countDocuments({ ownerId: user._id })

          userObj.stats = {
            totalPets: pets,
            totalWalkRequests: walkRequests
          }
        }

        return userObj
      })
    )

    res.json({
      users: usersWithStats,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error obteniendo usuarios:', error)
    res.status(500).json({
      error: 'Error interno del servidor'
    })
  }
})

// Obtener detalles de un usuario específico
router.get('/users/:id', async (req, res) => {
  try {
    const { id } = req.params

    const user = await User.findById(id).select('-passwordHash -refreshTokens')

    if (!user) {
      return res.status(404).json({
        error: 'Usuario no encontrado'
      })
    }

    const userObj = user.toObject()

    // Obtener información adicional según el rol
    if (user.role === 'WALKER') {
      const walkRequests = await WalkRequest.find({ walkerId: user._id })
        .populate('ownerId', 'name email')
        .populate('petId', 'name breed')
        .sort({ createdAt: -1 })
        .limit(10)

      const reviews = await Review.find({ walkerId: user._id })
        .populate('ownerId', 'name')
        .sort({ createdAt: -1 })
        .limit(10)

      userObj.recentWalks = walkRequests
      userObj.recentReviews = reviews
    } else if (user.role === 'OWNER') {
      const pets = await Pet.find({ ownerId: user._id, isActive: true })
      const walkRequests = await WalkRequest.find({ ownerId: user._id })
        .populate('walkerId', 'name email')
        .populate('petId', 'name breed')
        .sort({ createdAt: -1 })
        .limit(10)

      userObj.pets = pets
      userObj.recentWalks = walkRequests
    }

    res.json({ user: userObj })
  } catch (error) {
    console.error('Error obteniendo usuario:', error)
    res.status(500).json({
      error: 'Error interno del servidor'
    })
  }
})

// Suspender/Activar usuario
router.patch('/users/:id/toggle-active', async (req, res) => {
  try {
    const { id } = req.params

    const user = await User.findById(id)

    if (!user) {
      return res.status(404).json({
        error: 'Usuario no encontrado'
      })
    }

    user.isActive = !user.isActive
    await user.save()

    res.json({
      message: `Usuario ${user.isActive ? 'activado' : 'suspendido'} exitosamente`,
      user: user.getPublicProfile()
    })
  } catch (error) {
    console.error('Error actualizando usuario:', error)
    res.status(500).json({
      error: 'Error interno del servidor'
    })
  }
})


// GESTIÓN DE PASEOS


// Obtener todos los paseos con filtros
router.get('/walk-requests', async (req, res) => {
  try {
    const { status, walkerId, ownerId, page = 1, limit = 20 } = req.query
    const skip = (page - 1) * limit

    let query = {}

    if (status && status !== 'ALL') {
      query.status = status
    }
    if (walkerId) {
      query.walkerId = walkerId
    }
    if (ownerId) {
      query.ownerId = ownerId
    }

    const [walkRequests, total] = await Promise.all([
      WalkRequest.find(query)
        .populate('ownerId', 'name email phone')
        .populate('walkerId', 'name email phone')
        .populate('petId', 'name breed photoUrl')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      WalkRequest.countDocuments(query)
    ])

    res.json({
      walkRequests,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error obteniendo paseos:', error)
    res.status(500).json({
      error: 'Error interno del servidor'
    })
  }
})

// Cancelar un paseo (admin)
router.patch('/walk-requests/:id/cancel', async (req, res) => {
  try {
    const { id } = req.params
    const { reason } = req.body

    const walkRequest = await WalkRequest.findById(id)

    if (!walkRequest) {
      return res.status(404).json({
        error: 'Solicitud no encontrada'
      })
    }

    walkRequest.status = 'CANCELLED'
    walkRequest.walkerNotes = `Cancelado por administrador. Razón: ${reason || 'No especificada'}`
    await walkRequest.save()

    res.json({
      message: 'Paseo cancelado exitosamente',
      walkRequest
    })
  } catch (error) {
    console.error('Error cancelando paseo:', error)
    res.status(500).json({
      error: 'Error interno del servidor'
    })
  }
})


// GESTIÓN DE RESEÑAS


// Obtener todas las reseñas con filtros
router.get('/reviews', async (req, res) => {
  try {
    const { walkerId, ownerId, minRating, maxRating, page = 1, limit = 20 } = req.query
    const skip = (page - 1) * limit

    let query = {}

    if (walkerId) {
      query.walkerId = walkerId
    }
    if (ownerId) {
      query.ownerId = ownerId
    }
    if (minRating) {
      query.rating = { ...query.rating, $gte: parseInt(minRating) }
    }
    if (maxRating) {
      query.rating = { ...query.rating, $lte: parseInt(maxRating) }
    }

    const [reviews, total] = await Promise.all([
      Review.find(query)
        .populate('ownerId', 'name email')
        .populate('walkerId', 'name email')
        .populate('walkRequestId', 'scheduledAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Review.countDocuments(query)
    ])

    res.json({
      reviews,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error obteniendo reseñas:', error)
    res.status(500).json({
      error: 'Error interno del servidor'
    })
  }
})

// Eliminar una reseña (moderación)
router.delete('/reviews/:id', async (req, res) => {
  try {
    const { id } = req.params

    const review = await Review.findByIdAndDelete(id)

    if (!review) {
      return res.status(404).json({
        error: 'Reseña no encontrada'
      })
    }

    res.json({
      message: 'Reseña eliminada exitosamente'
    })
  } catch (error) {
    console.error('Error eliminando reseña:', error)
    res.status(500).json({
      error: 'Error interno del servidor'
    })
  }
})

export default router




