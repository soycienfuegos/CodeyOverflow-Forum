import React from 'react';
// Importamos los subcomponentes que mostrarán las partes del comentario
// FIX: Especificamos la extensión .js para máxima compatibilidad con algunos entornos de compilación.
import Header from './Header.js'; 
import Body from './Body.js';
import { MessageCircle, ThumbsUp, Repeat2 } from 'lucide-react'; // Iconos para acciones

/**
 * Componente Card:
 * Representa la tarjeta completa de un comentario.
 * Agrupa el Header (autor/fecha) y el Body (texto del comentario) y añade acciones.
 * * @param {object} props - Propiedades que contienen el objeto completo del comentario.
 * @returns {JSX.Element} La tarjeta de comentario estilizada.
 */
const Card = ({ commentObject }) => {
  // Desestructuramos las propiedades de interés para los contadores
  // Nota: Estas propiedades (replies, upvotes, reposts) deben existir en commentData.js
  const { replies, upvotes, reposts } = commentObject;

  return (
    // Contenedor principal de la tarjeta con estilo y sombra
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden">
      
      {/* 1. Header (Autor y Fecha) */}
      <Header commentObject={commentObject} />

      <div className="p-4">
        {/* 2. Body (Contenido del Comentario) */}
        {/* Le pasamos solo el texto del comentario al componente Body */}
        <Body comment={commentObject.comment} />

        {/* 3. Acciones/Contadores (Footer de la Tarjeta) */}
        <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-100 text-gray-500 text-sm">
          
          {/* Respuestas */}
          <div className="flex items-center space-x-1 cursor-pointer hover:text-green-600 transition-colors">
            <MessageCircle className="w-4 h-4" />
            <span className="font-medium">{replies || 0}</span>
            <span>Comentarios</span>
          </div>

          {/* Votos Positivos (Upvotes) */}
          <div className="flex items-center space-x-1 cursor-pointer hover:text-green-600 transition-colors">
            <ThumbsUp className="w-4 h-4" />
            <span className="font-medium">{upvotes || 0}</span>
            <span>Me gusta</span>
          </div>

          {/* Republicaciones (Reposts) */}
          <div className="flex items-center space-x-1 cursor-pointer hover:text-green-600 transition-colors">
            <Repeat2 className="w-4 h-4" />
            <span className="font-medium">{reposts || 0}</span>
            <span>Compartir</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Card;