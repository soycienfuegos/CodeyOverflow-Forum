import React from 'react';
// Usaremos iconos simples de lucide-react para los elementos de UI
import { User, Calendar } from 'lucide-react';

/**
 * Componente Header:
 * Muestra la información del autor, su imagen de perfil y la fecha del comentario.
 * * @param {object} props - Propiedades que incluyen el objeto completo del comentario.
 * @returns {JSX.Element} El encabezado estilizado del comentario.
 */
const Header = (props) => {
  const { author, timestamp, avatarUrl } = props.commentObject;

  // Función simple para formatear la fecha
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    try {
        return new Date(dateString).toLocaleDateString('es-ES', options);
    } catch (e) {
        return "Fecha desconocida";
    }
  };

  return (
    <div className="flex items-center space-x-3 p-2 border-b border-gray-100">
      {/* 1. Imagen de perfil (Avatar) */}
      {avatarUrl ? (
        <img 
          src={avatarUrl} 
          alt={`Avatar de ${author}`} 
          className="w-10 h-10 rounded-full object-cover border-2 border-green-400 p-0.5 shadow-md" 
          onError={(e) => {
            // En caso de error de carga, usa un placeholder con las iniciales del autor.
            e.target.onerror = null; // Evita bucle infinito
            e.target.src = `https://placehold.co/40x40/10B981/ffffff?text=${author.slice(0, 1)}`
          }}
        />
      ) : (
        // Placeholder si no hay URL de avatar
        <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white font-bold text-lg">
          {author.slice(0, 1).toUpperCase()}
        </div>
      )}

      <div className="flex-1 min-w-0">
        {/* 2. Nombre del Autor */}
        <p className="text-base font-semibold text-gray-900 truncate flex items-center">
            <User className="w-4 h-4 mr-1 text-green-600" />
            {author}
        </p>

        {/* 3. Fecha del Comentario */}
        <p className="text-sm text-gray-500 flex items-center mt-0.5">
          <Calendar className="w-3.5 h-3.5 mr-1" />
          {formatDate(timestamp)}
        </p>
      </div>
    </div>
  );
};

export default Header;