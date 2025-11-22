/* src/pages/admin/logs/DetalleError.jsx */
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { api } from '@/utils/api';
import { FileText, ArrowLeft, Copy, RefreshCw, AlertCircle, Clock, Database, User, Hash, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function DetalleError() {
  const navigate = useNavigate();
  const { errorId } = useParams();
  const [errorDetalles, setErrorDetalles] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Verificar autenticación
        if (!auth.isAuthenticated() || !auth.isAdmin()) {
          navigate('/login');
          return;
        }

        setLoading(true);
        setError(null);

        const response = await api.get(`/logs/admin/detalle/${errorId}/`);
        setErrorDetalles(response);
      } catch (err) {
        console.error('Error al cargar detalle de error:', err);
        setError(err.response?.data?.error || 'Error al cargar los detalles del error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [errorId, navigate]);

  const handleCopiar = async (texto) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch (err) {
      console.error('Error al copiar:', err);
    }
  };

  const handleRegresar = () => {
    navigate(-1); // Regresar a la página anterior
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-blue-200">Cargando detalles del error...</p>
        </div>
      </div>
    );
  }

  if (error || !errorDetalles) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-red-900/20 border border-red-800/50">
          <CardHeader className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center rounded-full bg-red-500/20">
              <AlertCircle className="w-8 h-8 text-red-300" />
            </div>
            <h2 className="text-xl font-bold text-white">Error al cargar los detalles</h2>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-red-200 mb-4">{error || 'No se encontraron detalles para este error'}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                onClick={handleRegresar}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Regresar
              </Button>
              <Button
                onClick={() => window.location.reload()}
                className="bg-amber-600 hover:bg-amber-700 text-white"
              >
                <RefreshCw className="w-4 h-4 mr-1" />
                Reintentar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Obtener valores de las variables de entorno
  const entornoVariables = () => {
    try {
      const contexto = errorDetalles.contexto || {};
      return JSON.stringify(contexto, null, 2);
    } catch (e) {
      return '{}';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex flex-col">
      <header className="relative z-10 p-4 md:p-6 border-b border-white/10 bg-black/40 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button
              onClick={handleRegresar}
              className="text-blue-200 hover:text-white p-1.5 hover:bg-white/10 rounded-full transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-300" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">Detalle del Error</h1>
              <p className="text-blue-200">ID: {errorDetalles.id}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6 overflow-auto">
        <div className="max-w-7xl mx-auto">
          {/* Cabecera con información crítica */}
          <div className="bg-gradient-to-r from-red-900/30 to-black/30 border border-red-800/50 rounded-xl p-4 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <AlertCircle className="w-5 h-5 text-red-400" />
                  <h2 className="text-lg font-bold text-white">{errorDetalles.mensaje}</h2>
                </div>
                <p className="text-red-200/80">{errorDetalles.modulo}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="destructive" className="text-xs px-2 py-0.5 flex items-center gap-1">
                  <Hash className="w-3 h-3" />
                  {errorDetalles.codigo_error}
                </Badge>
                <Badge variant={errorDetalles.nivel === 'CRITICAL' ? 'destructive' : 'warning'} className="text-xs px-2 py-0.5">
                  {errorDetalles.nivel}
                </Badge>
                <Badge variant={errorDetalles.visto_admin ? 'success' : 'warning'} className="text-xs px-2 py-0.5 flex items-center gap-1">
                  {errorDetalles.visto_admin ? (
                    <>
                      <CheckCircle className="w-3 h-3" />
                      Visto
                    </>
                  ) : (
                    <>
                      <Eye className="w-3 h-3" />
                      No visto
                    </>
                  )}
                </Badge>
                <Badge variant={errorDetalles.resuelto ? 'success' : 'destructive'} className="text-xs px-2 py-0.5 flex items-center gap-1">
                  {errorDetalles.resuelto ? (
                    <>
                      <CheckCircle className="w-3 h-3" />
                      Resuelto
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-3 h-3" />
                      No resuelto
                    </>
                  )}
                </Badge>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Columna izquierda - Detalles principales */}
            <div className="lg:col-span-2 space-y-6">
              {/* Detalle completo del error */}
              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-300" />
                    <h3 className="text-lg font-semibold text-white">Detalles del Error</h3>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <pre className="bg-black/40 p-4 rounded-lg overflow-x-auto text-sm text-red-300 font-mono max-h-96 overflow-y-auto">
                    {errorDetalles.detalle || 'Sin detalles adicionales disponibles'}
                  </pre>

                  <div className="mt-4 flex justify-end">
                    <Button
                      onClick={() => handleCopiar(errorDetalles.detalle || '')}
                      variant="outline"
                      className="text-blue-300 border-blue-500/30 hover:bg-blue-900/30"
                    >
                      <Copy className="w-4 h-4 mr-1" />
                      {copiado ? '¡Copiado!' : 'Copiar detalle'}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Información técnica */}
              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-purple-300" />
                    <h3 className="text-lg font-semibold text-white">Información Técnica</h3>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-xs font-medium text-blue-300 mb-1 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Fecha y hora
                        </h4>
                        <p className="text-white font-medium">
                          {format(new Date(errorDetalles.timestamp), "dd MMMM yyyy HH:mm:ss", { locale: es })}
                        </p>
                      </div>

                      <div>
                        <h4 className="text-xs font-medium text-blue-300 mb-1 flex items-center gap-1">
                          <Database className="w-3 h-3" />
                          Base de datos
                        </h4>
                        <p className="text-blue-100">
                          {errorDetalles.contexto?.db_backend || 'SQLite3'}
                        </p>
                      </div>

                      <div>
                        <h4 className="text-xs font-medium text-blue-300 mb-1 flex items-center gap-1">
                          <Hash className="w-3 h-3" />
                          Versión de Django
                        </h4>
                        <p className="text-blue-100">
                          {errorDetalles.contexto?.django_version || '5.2.7'}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <h4 className="text-xs font-medium text-blue-300 mb-1 flex items-center gap-1">
                          <User className="w-3 h-3" />
                          Usuario
                        </h4>
                        <p className="text-white font-medium">
                          {errorDetalles.usuario?.email || 'Anónimo'} {errorDetalles.usuario?.role ? `(${errorDetalles.usuario.role})` : ''}
                        </p>
                      </div>

                      <div>
                        <h4 className="text-xs font-medium text-blue-300 mb-1 flex items-center gap-1">
                          <Wifi className="w-3 h-3" />
                          Dirección IP
                        </h4>
                        <p className="text-blue-100 font-mono">
                          {errorDetalles.direccion_ip || '127.0.0.1'}
                        </p>
                      </div>

                      <div>
                        <h4 className="text-xs font-medium text-blue-300 mb-1 flex items-center gap-1">
                          <Smartphone className="w-3 h-3" />
                          User Agent
                        </h4>
                        <p className="text-blue-100 text-xs line-clamp-2">
                          {errorDetalles.contexto?.user_agent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Columna derecha - Acciones y contexto */}
            <div className="space-y-6">
              {/* Acciones rápidas */}
              <Card className="bg-gradient-to-br from-amber-900/20 to-black/30 border border-amber-800/30">
                <CardHeader className="border-b border-amber-800/30 pb-4">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-amber-300" />
                    <h3 className="text-lg font-semibold text-white">Acciones Rápidas</h3>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <Button
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium"
                      onClick={() => {/* Marcar como visto */}}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Marcar como visto
                    </Button>

                    <Button
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-medium"
                      onClick={() => {/* Marcar como resuelto */}}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Marcar como resuelto
                    </Button>

                    <Button
                      variant="outline"
                      className="w-full text-red-300 border-red-500/30 hover:bg-red-900/20"
                      onClick={() => {/* Eliminar error */}}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Eliminar registro
                    </Button>

                    <Button
                      variant="outline"
                      className="w-full text-amber-300 border-amber-500/30 hover:bg-amber-900/20"
                      onClick={() => window.location.reload()}
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Recargar datos
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Variables de entorno y contexto */}
              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <Code className="w-5 h-5 text-purple-300" />
                    <h3 className="text-lg font-semibold text-white">Contexto de Ejecución</h3>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-xs font-medium text-blue-300 mb-1">Variables de Entorno</h4>
                      <pre className="bg-black/40 p-3 rounded-lg overflow-x-auto text-xs text-blue-100 max-h-48 overflow-y-auto">
                        {entornoVariables()}
                      </pre>
                    </div>

                    <div>
                      <h4 className="text-xs font-medium text-blue-300 mb-1">Solicitud HTTP</h4>
                      <div className="space-y-1 text-sm text-blue-100">
                        <div className="flex justify-between">
                          <span className="text-blue-300">URL:</span>
                          <span>{errorDetalles.url}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-300">Método:</span>
                          <span>{errorDetalles.metodo_http}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-300">Referrer:</span>
                          <span>{errorDetalles.contexto?.referer || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Estadísticas relacionadas */}
              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-green-300" />
                    <h3 className="text-lg font-semibold text-white">Estadísticas Relacionadas</h3>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="border-b border-white/10 pb-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-blue-200">Errores en las últimas 24h</span>
                        <span className="text-white font-medium">15</span>
                      </div>
                      <div className="h-1 bg-white/10 rounded-full mt-2">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: '65%' }}></div>
                      </div>
                    </div>

                    <div className="border-b border-white/10 pb-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-blue-200">Errores no resueltos</span>
                        <span className="text-white font-medium">8</span>
                      </div>
                      <div className="h-1 bg-white/10 rounded-full mt-2">
                        <div className="h-full bg-amber-500 rounded-full" style={{ width: '35%' }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm">
                        <span className="text-blue-200">Tiempo promedio de resolución</span>
                        <span className="text-white font-medium">4.2h</span>
                      </div>
                      <div className="h-1 bg-white/10 rounded-full mt-2">
                        <div className="h-full bg-green-500 rounded-full" style={{ width: '78%' }}></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-4 text-center text-blue-200/80 text-sm border-t border-white/10">
        <p>© {new Date().getFullYear()} Sistema de Administración de Errores - Portal Ciudadano</p>
      </footer>
    </div>
  );
}