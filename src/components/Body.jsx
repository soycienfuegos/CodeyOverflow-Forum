import React from 'react';

/**
 * Componente Body:
 * Encargado de mostrar el contenido principal del comentario.
 * Recibe el objeto completo de props, pero solo utiliza la propiedad 'comment'.
 * * @param {object} props - Las propiedades pasadas al componente, incluyendo commentObject.
 * @returns {JSX.Element} Un elemento <p> con el texto del comentario.
 */
const Body = (props) => {
  // Desestructuramos la propiedad 'comment' del objeto commentObject
  const commentText = props.comment; 

  return (
    // Usa 'p' para el cuerpo del texto del comentario.
    <p className="text-gray-700 mt-2 p-3 bg-gray-50 rounded-lg">
      {commentText}
    </p>
  );
};

// Exportamos el componente para que pueda ser utilizado por Card.js
export default Body;