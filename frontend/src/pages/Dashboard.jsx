import { useState, useEffect } from "react";
import { User } from "@/entities/User";
import { Anuncio } from "@/entities/Anuncio";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [anuncios, setAnuncios] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      const anunciosData = await Anuncio.filter();
      setAnuncios(anunciosData);
    } catch (error) {
      console.error("Error:", error);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
  }

  return (
    <div className="min-h-screen p-4 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Bienvenido, {user?.full_name || 'Usuario'}</h1>

        {user?.estatus_validacion === 'pendiente' && (
          <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-6">
            <p>Tu cuenta está pendiente de validación por el municipio.</p>
          </div>
        )}

        <div className="bg-white p-6 rounded-xl shadow mb-6">
          <h2 className="text-2xl font-bold mb-4">Anuncios Recientes</h2>
          {anuncios.length > 0 ? (
            <div className="space-y-4">
              {anuncios.map(anuncio => (
                <div key={anuncio.id} className="border-l-4 border-blue-500 pl-4">
                  <h3 className="font-bold">{anuncio.titulo}</h3>
                  <p>{anuncio.contenido}</p>
                  <p className="text-sm text-gray-500 mt-2">
                    {new Date(anuncio.fecha_publicacion).toLocaleDateString('es-MX')}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p>No hay anuncios disponibles.</p>
          )}
        </div>

        <div className="text-center mt-8">
          <a href="/contacto" className="text-blue-600 hover:underline">¿Necesitas ayuda? Contáctanos</a>
        </div>
      </div>
    </div>
  );
}