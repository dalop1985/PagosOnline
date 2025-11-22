import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '@/utils/auth';
import BitacoraErrorCard from '@/components/logs/BitacoraErrorCard';
import FiltrosErrores from '@/components/logs/FiltrosErrores';
import EstadisticasErrores from '@/components/logs/EstadisticasErrores';

export default function PanelAdminErrores() {
  const navigate = useNavigate();
  const [errores, setErrores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [estadisticas, setEstadisticas] = useState({
    total: 0,
    noVistos: 0,
    noResueltos: 0,
    porNivel: [],
    porModulo: []
  });
  const [filtrosAplicados, setFiltrosAplicados] = useState({});
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

  useEffect(() => {
    if (!auth.isAuthenticated() || !auth.isAdmin()) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);

        // Obtener errores y estadísticas
        const [erroresRes, estadisticasRes] = await Promise.all([
          fetch(`${API_URL}/api/logs/admin/errores/`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
            }
          }),
          fetch(`${API_URL}/api/logs/admin/estadisticas/`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
            }
          })
        ]);

        if (!erroresRes.ok) {
          throw new Error('Error al cargar la bitácora de errores');
        }

        if (!estadisticasRes.ok) {
          throw new Error('Error al cargar las estadísticas');
        }

        const erroresData = await erroresRes.json();
        const estadisticasData = await estadisticasRes.json();

        setErrores(erroresData);
        setEstadisticas(estadisticasData);
        setLoading(false);
      } catch (err) {
        console.error('Error al cargar datos:', err);
        setError(err.message || 'Error al cargar la bitácora de errores');
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate, API_URL]);

  const handleFilterChange = async (filtros) => {
    setFiltrosAplicados(filtros);

    try {
      setLoading(true);

      const params = new URLSearchParams();
      Object.entries(filtros).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });

      const response = await fetch(`${API_URL}/api/logs/admin/errores/?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al aplicar filtros');
      }

      const data = await response.json();
      setErrores(data);
    } catch (err) {
      console.error('Error al filtrar:', err);
      setError(err.message || 'Error al aplicar los filtros');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVisto = async (errorId) => {
    try {
      const response = await fetch(`${API_URL}/api/logs/admin/errores/${errorId}/toggle-visto/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Error al actualizar estado');
      }

      const updatedError = await response.json();

      // Actualizar localmente
      setErrores(prev => prev.map(err =>
        err.id === errorId ? { ...err, visto_admin: updatedError.visto_admin } : err
      ));

      // Actualizar estadísticas
      setEstadisticas(prev => ({
        ...prev,
        noVistos: prev.noVistos + (updatedError.visto_admin ? -1 : 1)
      }));
    } catch (err) {
      console.error('Error al actualizar visto:', err);
      setError(err.message || 'Error al actualizar el estado');
    }
  };

  const handleToggleResuelto = async (errorId) => {
    try {
      const response = await fetch(`${API_URL}/api/logs/admin/errores/${errorId}/toggle-resuelto/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Error al actualizar estado');
      }

      const updatedError = await response.json();

      // Actualizar localmente
      setErrores(prev => prev.map(err =>
        err.id === errorId ? { ...err, resuelto: updatedError.resuelto, visto_admin: true } : err
      ));

      // Actualizar estadísticas
      setEstadisticas(prev => ({
        ...prev,
        noResueltos: prev.noResueltos + (updatedError.resuelto ? -1 : 1),
        noVistos: prev.noVistos - 1 // Marcar como visto
      }));
    } catch (err) {
      console.error('Error al actualizar resuelto:', err);
      setError(err.message || 'Error al actualizar el estado');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-900 to-blue-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-blue-200">Cargando bitácora de errores...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-900 to-blue-900">
        <div className="text-center p-6 bg-red-900/30 rounded-xl max-w-md">
          <h2 className="text-xl font-bold mb-2 text-red-200">Error al cargar los datos</h2>
          <p className="text-red-300 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-blue-900 text-white">
      {/* Fondo con textura sutil */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `url("image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.1'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      ></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Bitácora de Errores</h1>
          <p className="text-blue-200 max-w-2xl">
            Monitorea y gestiona todos los errores del sistema en tiempo real.
            Identifica patrones y resuelve problemas antes de que afecten a los ciudadanos.
          </p>
        </div>

        {/* Estadísticas */}
        <EstadisticasErrores estadisticas={estadisticas} />

        {/* Filtros */}
        <FiltrosErrores onFilterChange={handleFilterChange} />

        {/* Listado de errores */}
        <div className="space-y-4">
          {errores.length === 0 ? (
            <div className="bg-white/5 backdrop-blur-sm border border-dashed border-white/20 rounded-xl p-12 text-center">
              <div className="inline-block p-4 bg-blue-900/30 rounded-full mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2">¡Excelente! No hay errores</h3>
              <p className="text-blue-300">
                No se encontraron errores con los filtros aplicados.
                {Object.keys(filtrosAplicados).some(k => filtrosAplicados[k]) &&
                  ' Intenta ajustar los filtros para ver más resultados.'
                }
              </p>
            </div>
          ) : (
            errores.map(error => (
              <BitacoraErrorCard
                key={error.id}
                error={error}
                onToggleVisto={handleToggleVisto}
                onToggleResuelto={handleToggleResuelto}
              />
            ))
          )}
        </div>

        {/* Paginación (opcional) */}
        {errores.length > 0 && (
          <div className="mt-8 flex justify-center">
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg px-4 py-2">
              <p className="text-blue-200">
                Mostrando {errores.length} de {estadisticas.total} errores
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}