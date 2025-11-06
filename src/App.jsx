import React, { useState, useEffect } from 'react';
import { MessageSquare, ThumbsUp, MessageCircle, Repeat2 } from 'lucide-react';

// --- Funciones de Utilidad ---
const formatDate = (dateString) => {
  const now = new Date();
  const date = new Date(dateString);
  const diffInMinutes = Math.floor((now - date) / (1000 * 60));
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInMinutes < 1) return "Ahora mismo";
  if (diffInMinutes < 60) return `${diffInMinutes}m`;
  if (diffInHours < 24) return `${diffInHours}h`;
  if (diffInDays < 7) return `${diffInDays}d`;
  
  return date.toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' });
};

// --- Componentes Reutilizables ---

// Componente para el cuerpo del comentario (texto principal)
const Body = ({ comment, timestamp }) => (
  <div className="mt-2">
    <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
      {comment}
    </p>
    <span className="mt-1 text-xs text-gray-500 block">
      Publicado hace {formatDate(timestamp)}
    </span>
  </div>
);

// Componente para la cabecera del comentario (autor y avatar)
const Header = ({ author, avatarUrl }) => (
  <div className="flex items-center space-x-3">
    {/* Avatar */}
    <img
      src={avatarUrl}
      alt={`Avatar de ${author}`}
      className="w-10 h-10 rounded-full object-cover border-2 border-green-200"
      onError={(e) => {
        // Fallback si la URL de la imagen de placeholder falla
        e.target.onerror = null;
        e.target.src = 'https://placehold.co/40x40/6B7280/ffffff?text=?';
      }}
    />
    {/* Autor */}
    <p className="text-sm font-semibold text-gray-800 hover:text-green-600 transition duration-150 cursor-pointer">
      {author}
    </p>
    {/* Badge de Verificado/Pro si fuera necesario */}
    {/* <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">Pro</span> */}
  </div>
);

// Componente Tarjeta de Comentario (Combina Header, Body y Footer)
const Card = ({ commentObject }) => {
  const { author, avatarUrl, timestamp, comment, replies, upvotes, reposts } = commentObject;

  const ActionButton = ({ icon: Icon, count, label }) => (
    <button className="flex items-center space-x-1 text-sm text-gray-500 hover:text-green-600 transition duration-150 group">
      <Icon className="w-4 h-4 group-hover:scale-110 transition-transform duration-150" />
      <span className="font-medium">{count}</span>
      <span className="sr-only">{label}</span>
    </button>
  );

  return (
    <div className="bg-white p-5 rounded-xl shadow-lg border-t border-gray-100 transform hover:shadow-xl transition duration-300">
      <Header author={author} avatarUrl={avatarUrl} />
      <Body comment={comment} timestamp={timestamp} />
      
      {/* Footer de Acciones */}
      <div className="mt-4 pt-3 border-t border-gray-100 flex justify-start space-x-6">
        <ActionButton 
          icon={ThumbsUp} 
          count={upvotes} 
          label="Me gusta" 
        />
        <ActionButton 
          icon={MessageCircle} 
          count={replies} 
          label="Respuestas" 
        />
        <ActionButton 
          icon={Repeat2} 
          count={reposts} 
          label="Compartir" 
        />
      </div>
    </div>
  );
};


// ------------------------------------
// --- Datos Simulados ---
// ------------------------------------
const initialCommentsData = [
  {
    id: 'c1',
    author: 'Elena_Guzman',
    avatarUrl: 'https://placehold.co/40x40/4F46E5/ffffff?text=EG',
    timestamp: new Date(Date.now() - 3600000).toISOString(), // Hace 1 hora
    comment: '¡Gran análisis! Me encanta cómo abordaste el impacto de la IA en la creatividad. Creo que la clave está en verla como una herramienta, no como un reemplazo.',
    replies: 15,
    upvotes: 42,
    reposts: 5,
  },
  {
    id: 'c2',
    author: 'Ricardo_M',
    avatarUrl: 'https://placehold.co/40x40/DC2626/ffffff?text=RM',
    timestamp: new Date(Date.now() - 86400000).toISOString(), // Hace 1 día
    comment: 'No estoy tan seguro. ¿Qué pasa con el sesgo algorítmico? Es algo que debemos considerar seriamente antes de adoptar estas tecnologías a gran escala.',
    replies: 8,
    upvotes: 21,
    reposts: 2,
  },
  {
    id: 'c3',
    author: 'Sofia_Tech',
    avatarUrl: 'https://placehold.co/40x40/059669/ffffff?text=ST',
    timestamp: new Date(Date.now() - 604800000).toISOString(), // Hace 7 días
    comment: 'Totalmente de acuerdo con Elena. Las herramientas de IA permiten a los artistas enfocarse en la visión general, dejando tareas repetitivas al algoritmo. ¡Es el futuro de la colaboración!',
    replies: 3,
    upvotes: 75,
    reposts: 10,
  },
];


// ------------------------------------
// 3. Inicialización de Firebase (sin cambios)
// ------------------------------------
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, query, onSnapshot } from 'firebase/firestore';

const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

// ------------------------------------
// 4. Componente Principal de la Aplicación
// ------------------------------------
const App = () => {
  const [comments, setComments] = useState(initialCommentsData);
  const [db, setDb] = useState(null);
  const [auth, setAuth] = useState(null);
  const [userId, setUserId] = useState(null);

  // Inicialización y Autenticación
  useEffect(() => {
    try {
      if (Object.keys(firebaseConfig).length === 0 || !firebaseConfig.apiKey) {
        console.warn("Firebase config not available. Running in local data mode.");
        // Si no hay config, mantenemos userId en null o un UUID ficticio si lo necesitáramos
        return;
      }

      const app = initializeApp(firebaseConfig);
      const firestore = getFirestore(app);
      const authInstance = getAuth(app);
      setDb(firestore);
      setAuth(authInstance);
      
      const authenticate = async () => {
        try {
          if (initialAuthToken) {
            await signInWithCustomToken(authInstance, initialAuthToken);
          } else {
            await signInAnonymously(authInstance);
          }
        } catch (error) {
          console.error("Firebase Auth Error:", error);
        }
      };

      const unsubscribe = onAuthStateChanged(authInstance, (user) => {
        if (user) {
          setUserId(user.uid);
        } else {
          authenticate();
        }
      });

      return () => unsubscribe();
      
    } catch (error) {
      console.error("Error durante la inicialización de Firebase:", error);
    }
  }, []);

  // Carga de Datos (Simulada por ahora - lista para Firestore)
  useEffect(() => {
    if (!db || !userId) {
      // Esperar a que Firebase y el usuario estén listos
      return;
    }
    
    // Aquí iría el onSnapshot real para la carga de datos en tiempo real
    /*
    try {
      const q = query(collection(db, `/artifacts/${appId}/public/data/comments`));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const fetchedComments = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setComments(fetchedComments);
      }, (error) => {
        console.error("Error al escuchar Firestore:", error);
      });
      return () => unsubscribe();
    } catch (error) {
      console.error("Error al configurar onSnapshot:", error);
    }
    */

  }, [db, userId]);

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8 font-sans">
      <header className="max-w-3xl mx-auto mb-6 p-4 bg-white shadow-xl rounded-xl border-t-4 border-green-600">
        <div className="flex items-center space-x-3">
          <MessageSquare className="w-8 h-8 text-green-600" />
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Feed de Comentarios
          </h1>
        </div>
        <p className="mt-2 text-gray-600 text-sm">
            Mostrando {comments.length} comentarios de prueba. Tu ID de usuario: <span className="font-mono text-xs bg-gray-100 p-1 rounded-md text-gray-700">{userId || 'Cargando Auth...'}</span>
        </p>
      </header>
      
      <main className="max-w-3xl mx-auto space-y-5">
        {comments.map((comment) => (
          <Card key={comment.id} commentObject={comment} />
        ))}
      </main>

      <footer className="max-w-3xl mx-auto mt-8 text-center text-gray-500 text-sm">
        <p>Desarrollado con React y Tailwind CSS.</p>
      </footer>
    </div>
  );
};

export default App;