import { useQuery } from '@tanstack/react-query'
import { Users, Dog, Calendar, Star, TrendingUp, CheckCircle, XCircle, Clock } from 'lucide-react'
import { adminService } from '../../services/admin'

const DashboardAdmin = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-dashboard-stats'],
    queryFn: () => adminService.getDashboardStats()
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const statCards = [
    {
      title: 'Total Usuarios',
      value: stats?.users?.total || 0,
      icon: Users,
      color: 'bg-blue-500',
      subtitle: `${stats?.users?.owners || 0} dueños, ${stats?.users?.walkers || 0} paseadores`
    },
    {
      title: 'Nuevos Esta Semana',
      value: stats?.users?.newThisWeek || 0,
      icon: TrendingUp,
      color: 'bg-green-500',
      subtitle: 'Usuarios registrados'
    },
    {
      title: 'Total Paseos',
      value: stats?.walkRequests?.total || 0,
      icon: Calendar,
      color: 'bg-purple-500',
      subtitle: `${stats?.walkRequests?.completed || 0} completados`
    },
    {
      title: 'Paseos Hoy',
      value: stats?.walkRequests?.today || 0,
      icon: Dog,
      color: 'bg-orange-500',
      subtitle: 'Programados para hoy'
    },
    {
      title: 'Rating Promedio',
      value: stats?.platform?.averageRating || '0.00',
      icon: Star,
      color: 'bg-yellow-500',
      subtitle: `${stats?.platform?.totalReviews || 0} reseñas`
    },
    {
      title: 'Mascotas Registradas',
      value: stats?.platform?.totalPets || 0,
      icon: Dog,
      color: 'bg-pink-500',
      subtitle: 'En la plataforma'
    }
  ]

  const walkStatusCards = [
    {
      title: 'Pendientes',
      value: stats?.walkRequests?.pending || 0,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    },
    {
      title: 'Aceptados',
      value: stats?.walkRequests?.accepted || 0,
      icon: CheckCircle,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Completados',
      value: stats?.walkRequests?.completed || 0,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Cancelados',
      value: stats?.walkRequests?.cancelled || 0,
      icon: XCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    }
  ]

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard de Administración</h1>
        <p className="text-gray-600 mt-2">Vista general de la plataforma MiPaseo</p>
      </div>

      {/* Estadísticas Principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <div key={index} className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500 mt-1">{stat.subtitle}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Estado de Paseos */}
      <div className="card p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Estado de Paseos</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {walkStatusCards.map((stat, index) => (
            <div key={index} className={`${stat.bgColor} p-4 rounded-lg`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-sm font-medium ${stat.color}`}>{stat.title}</span>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Resumen Semanal */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Actividad Esta Semana</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <Calendar className="h-5 w-5 text-primary-600 mr-3" />
                <span className="text-gray-700">Paseos programados</span>
              </div>
              <span className="text-lg font-bold text-gray-900">
                {stats?.walkRequests?.thisWeek || 0}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <Users className="h-5 w-5 text-secondary-600 mr-3" />
                <span className="text-gray-700">Nuevos usuarios</span>
              </div>
              <span className="text-lg font-bold text-gray-900">
                {stats?.users?.newThisWeek || 0}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <Dog className="h-5 w-5 text-pink-600 mr-3" />
                <span className="text-gray-700">Total mascotas</span>
              </div>
              <span className="text-lg font-bold text-gray-900">
                {stats?.platform?.totalPets || 0}
              </span>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Calidad del Servicio</h2>
          <div className="space-y-4">
            <div className="text-center p-6 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg">
              <Star className="h-12 w-12 text-yellow-500 mx-auto mb-2" />
              <p className="text-4xl font-bold text-gray-900 mb-1">
                {stats?.platform?.averageRating || '0.00'}
              </p>
              <p className="text-gray-600">Rating Promedio</p>
              <p className="text-sm text-gray-500 mt-2">
                Basado en {stats?.platform?.totalReviews || 0} reseñas
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-2xl font-bold text-green-600">
                  {stats?.walkRequests?.completed || 0}
                </p>
                <p className="text-sm text-gray-600">Completados</p>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <p className="text-2xl font-bold text-red-600">
                  {stats?.walkRequests?.cancelled || 0}
                </p>
                <p className="text-sm text-gray-600">Cancelados</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardAdmin




