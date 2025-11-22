import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { format } from 'date-fns';
import es from 'date-fns/locale/es';

export default function DetalleError() {
  const navigate = useNavigate();
  const { errorId } = useParams();
  const [errorDetallado, setErrorDetallado] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorCarga, setErrorCarga] = useState(null);
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

  useEffect(() => {
    if (!auth.isAuthenticated() || !auth.isAdmin()) {
      navigate('/login');
      return;
    }

    const fetchError = async () => {
      try {
        setLoading(true);

        const response = await fetch(`${API_URL}/api/logs/admin/errores/${errorId}/`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
          }
        });

        if (!response.ok) {
          throw new Error('Error al cargar el detalle del error');
        }

        const data = await response.json();
        setErrorDetallado(data);

        // Marcar como visto si no lo estaba
        if (!data.visto_admin) {
          await fetch(`${API_URL}/api/logs/admin/errores/${errorId}/toggle-visto/`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
              'Content-Type': 'application/json'
            }
          });
        }
      } catch (err) {
        console.error('Error al cargar detalle:', err);
        setErrorCarga(err.message || 'Error al cargar el detalle del error');
      } finally {
        setLoading(false);
      }
    };

    fetchError();
  }, [navigate, errorId, API_URL]);

  const handleToggleResuelto = async () => {
    if (!errorDetallado) return;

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
      setErrorDetallado(updatedError);
    } catch (err) {
      console.error('Error al actualizar resuelto:', err);
      setErrorCarga(err.message || 'Error al actualizar el estado');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-900 to-blue-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-blue-200">Cargando detalle del error...</p>
        </div>
      </div>
    );
  }

  if (errorCarga) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-900 to-blue-900">
        <div className="text-center p-6 bg-red-900/30 rounded-xl max-w-md">
          <h2 className="text-xl font-bold mb-2 text-red-200">Error al cargar los datos</h2>
          <p className="text-red-300 mb-4">{errorCarga}</p>
          <button
            onClick={() => navigate(-1)}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg"
          >
            Volver atrás
          </button>
        </div>
      </div>
    );
  }

  if (!errorDetallado) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-900 to-blue-900">
        <div className="text-center p-6 bg-yellow-900/30 rounded-xl max-w-md">
          <h2 className="text-xl font-bold mb-2 text-yellow-200">Error no encontrado</h2>
          <p className="text-yellow-300 mb-4">El error que buscas no existe o ha sido eliminado.</p>
          <button
            onClick={() => navigate('/admin/logs')}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg"
          >
            Volver al panel de errores
          </button>
        </div>
      </div>
    );
  }

  const nivelColores = {
    DEBUG: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    INFO: 'bg-green-500/20 text-green-400 border-green-500/30',
    WARNING: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    ERROR: 'bg-red-500/20 text-red-400 border-red-500/30',
    CRITICAL: 'bg-purple-500/20 text-purple-400 border-purple-500/30'
  };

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
        {/* Botón de volver */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-blue-300 hover:text-blue-200 mb-6 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Volver al panel de errores
        </button>

        {/* Header del error */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                nivelColores[errorDetallado.nivel]
              }`}>
                {errorDetallado.get_nivel_display}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold mt-2">
                {errorDetallado.mensaje}
              </h1>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleToggleResuelto}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  errorDetallado.resuelto
                    ? 'bg-gray-500 hover:bg-gray-400 text-white'
                    : 'bg-green-600 hover:bg-green-500 text-white'
                }`}
              >
                {errorDetallado.resuelto ? 'Marcar como pendiente' : 'Marcar como resuelto'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-3">
              <div className="text-blue-400 mb-1">Fecha y hora</div>
              <div className="font-medium">
                {format(new Date(errorDetallado.timestamp), 'dd MMM yyyy HH:mm:ss', { locale: es })}
              </div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-3">
              <div className="text-blue-400 mb-1">Código HTTP</div>
              <div className="font-medium">
                {errorDetallado.codigo_error || 'N/A'}
              </div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-3">
              <div className="text-blue-400 mb-1">Módulo</div>
              <div className="font-medium">
                {errorDetallado.modulo}
              </div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-3">
              <div className="text-blue-400 mb-1">ID de referencia</div>
              <div className="font-mono font-medium">
                LOG-{errorDetallado.id.toString().padStart(6, '0')}
              </div>
            </div>
          </div>
        </div>

        {/* Contenido principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Detalle completo */}
          <div className="lg:col-span-2">
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
              <div className="border-b border-white/10 bg-black/20 px-4 md:px-6 py-3">
                <h2 className="font-bold text-lg">Detalle completo del error</h2>
              </div>
              <div className="p-4 md:p-6 max-h-[600px] overflow-y-auto font-mono text-sm">
                <pre className="text-blue-200 whitespace-pre-wrap break-words">
                  {errorDetallado.detalle}
                </pre>
              </div>
            </div>

            {/* Pila de llamadas (si está disponible) */}
            {errorDetallado.traceback && (
              <div className="mt-6 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
                <div className="border-b border-white/10 bg-black/20 px-4 md:px-6 py-3">
                  <h2 className="font-bold text-lg">Pila de llamadas (Traceback)</h2>
                </div>
                <div className="p-4 md:p-6 max-h-[400px] overflow-y-auto font-mono text-sm">
                  <pre className="text-red-300 whitespace-pre-wrap break-words">
                    {errorDetallado.traceback}
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* Información contextual */}
          <div>
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
              <div className="border-b border-white/10 bg-black/20 px-4 md:px-6 py-3">
                <h2 className="font-bold text-lg">Información contextual</h2>
              </div>
              <div className="p-4 md:p-6 space-y-6">
                <div>
                  <h3 className="font-bold text-blue-300 mb-2">Request</h3>
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-x-4 gap-y-2">
                      <div>
                        <div className="text-blue-400 text-sm">URL</div>
                        <div className="text-blue-200 break-all">{errorDetallado.url || 'No disponible'}</div>
                      </div>
                      <div>
                        <div className="text-blue-400 text-sm">Método</div>
                        <div className="text-blue-200">{errorDetallado.metodo_http || 'No disponible'}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-blue-300 mb-2">Usuario</h3>
                  <div className="space-y-2">
                    {errorDetallado.usuario ? (
                      <>
                        <div>
                          <div className="text-blue-400 text-sm">Nombre</div>
                          <div className="text-blue-200">{errorDetallado.usuario.nombre}</div>
                        </div>
                        <div>
                          <div className="text-blue-400 text-sm">Email</div>
                          <div className="text-blue-200">{errorDetallado.usuario.email}</div>
                        </div>
                        <div>
                          <div className="text-blue-400 text-sm">Rol</div>
                          <div className="text-blue-200">{errorDetallado.usuario.rol || 'N/A'}</div>
                        </div>
                      </>
                    ) : (
                      <div className="text-blue-200">Usuario anónimo</div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-blue-300 mb-2">Dirección IP</h3>
                  <div className="text-blue-200">{errorDetallado.direccion_ip || 'No disponible'}</div>
                </div>

                <div>
                  <h3 className="font-bold text-blue-300 mb-2">Estado</h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${
                        errorDetallado.visto_admin ? 'bg-green-400' : 'bg-red-400'
                      }`}></span>
                      <span className={`text-sm ${
                        errorDetallado.visto_admin ? 'text-green-300' : 'text-red-300'
                      }`}>
                        {errorDetallado.visto_admin ? 'Visto por administrador' : 'No visto por administrador'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${
                        errorDetallado.resuelto ? 'bg-green-400' : 'bg-yellow-400'
                      }`}></span>
                      <span className={`text-sm ${
                        errorDetallado.resuelto ? 'text-green-300' : 'text-yellow-300'
                      }`}>
                        {errorDetallado.resuelto ? 'Resuelto' : 'Pendiente de resolución'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Acciones adicionales */}
        <div className="mt-8 border-t border-white/10 pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="font-bold text-lg mb-2">Acciones adicionales</h3>
              <p className="text-blue-300">Registra las acciones que realices para resolver este error</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => {
                  // Lógica para agregar nota
                  alert('Funcionalidad para agregar notas próximamente');
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition"
              >
                Agregar nota
              </button>
              <button
                onClick={() => {
                  // Lógica para reasignar
                  alert('Funcionalidad para reasignar error próximamente');
                }}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-medium transition"
              >
                Reasignar
              </button>
              <button
                onClick={() => {
                  // Lógica para exportar
                  const blob = new Blob([JSON.stringify(errorDetallado, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `error-${errorDetallado.id}-${new Date().toISOString().split('T')[0]}.json`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                }}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg font-medium transition"
              >
                Exportar datos
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}