import { Star } from 'lucide-react'

const MisResenas = () => {
  return (
    <div className="px-4 py-6 sm:px-0">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Mis Reseñas</h1>

      <div className="text-center py-12">
        <Star className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No tienes reseñas aún</h3>
        <p className="text-gray-500">Las reseñas de tus clientes aparecerán aquí</p>
      </div>
    </div>
  )
}

export default MisResenas