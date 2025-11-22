/* src/pages/admin/logs/PanelAdminErrores.jsx */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { api } from '@/utils/api';
import { FileText, AlertCircle, Database, RefreshCw, Filter, Download, Search, ArrowLeft, Eye, CheckCircle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import BitacoraErrorCard from '@/components/logs/BitacoraErrorCard';
import FiltrosErrores from '@/components/logs/FiltrosErrores';
import EstadisticasErrores from '@/components/logs/EstadisticasErrores';
import AccionesMasivas from '@/components/logs/AccionesMasivas';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function PanelAdminErrores() {
  const navigate = useNavigate();
  const [errores, setErrores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [estadisticas, setEstadisticas] = useState(null);
  const [seleccionados, setSeleccionados] = useState([]);
  const [filtros, setFiltros] = useState({
    nivel: '',
    modulo: '',
    resuelto: '',
    visto: '',
    fecha_inicio: '',
    fecha_fin: '',
    busqueda: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Verificar autenticación
        const currentUser = auth.getCurrentUser();
        if (!currentUser || !auth.isAdmin()) {
          navigate('/login');
          return;
        }

        setLoading(true);
        setError(null);

        // Obtener estadísticas
        const statsResponse = await api.get('/logs/admin/estadisticas/');
        setEstadisticas(statsResponse);

        // Obtener errores con filtros
        await fetchErrores();
      } catch (err) {
        console.error('Error al cargar datos:', err);
        setError(err.response?.data?.error || 'Error al cargar los datos del panel de administración');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate, filtros, page]);

  const fetchErrores = async () => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        page_size: '20',
        ...Object.fromEntries(Object.entries(filtros).filter(([_, v]) => v !== ''))
      });

      const response = await api.get(`/logs/admin/?${params.toString()}`);

      setErrores(response.results || []);
      setTotalPages(response.total_pages || 1);
    } catch (err) {
      console.error('Error al cargar errores:', err);
      setError(err.response?.data?.error || 'Error al cargar los errores');
    }
  };

  const handleFiltroChange = (campo, valor) => {
    setFiltros(prev => ({
      ...prev,
      [campo]: valor
    }));
    setPage(1); // Reiniciar a la primera página al cambiar filtros
  };

  const handleBuscar = () => {
    setPage(1);
    fetchErrores();
  };

  const handleLimpiar = () => {
    setFiltros({
      nivel: '',
      modulo: '',
      resuelto: '',
      visto: '',
      fecha_inicio: '',
      fecha_fin: '',
      busqueda: ''
    });
    setPage(1);
  };

  const handleExportar = async () => {
    try {
      const params = new URLSearchParams({
        ...Object.fromEntries(Object.entries(filtros).filter(([_, v]) => v !== ''))
      });

      const response = await api.get(`/logs/admin/exportar/?${params.toString()}`);

      // Crear enlace de descarga
      const url = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `errores_${format(new Date(), 'yyyyMMdd_HHmmss')}.csv`);
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);

      alert('Archivo CSV exportado correctamente');
    } catch (err) {
      console.error('Error al exportar:', err);
      alert('Error al exportar los datos: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleToggleSeleccion = (errorId) => {
    setSeleccionados(prev =>
      prev.includes(errorId)
        ? prev.filter(id => id !== errorId)
        : [...prev, errorId]
    );
  };

  const handleSeleccionarTodos = (checked) => {
    if (checked) {
      setSeleccionados(errores.map(error => error.id));
    } else {
      setSeleccionados([]);
    }
  };

  const handleAccionesMasivas = async (accion) => {
    if (seleccionados.length === 0) return;

    try {
      let endpoint = '';
      let metodo = 'POST';

      switch (accion) {
        case 'marcar_vistos':
          endpoint = '/logs/admin/marcar-vistos/';
          break;
        case 'marcar_resueltos':
          endpoint = '/logs/admin/marcar-resueltos/';
          break;
        case 'eliminar':
          endpoint = '/logs/admin/eliminar-seleccionados/';
          metodo = 'DELETE';
          break;
        case 'exportar':
          handleExportar();
          return;
      }

      const response = await api[metodo.toLowerCase()](endpoint, { errores_seleccionados: seleccionados });

      // Actualizar la lista de errores
      setSeleccionados([]);
      fetchErrores();

      // Actualizar estadísticas
      const statsResponse = await api.get('/logs/admin/estadisticas/');
      setEstadisticas(statsResponse);

      alert(response.message || 'Acción realizada correctamente');
    } catch (err) {
      console.error(`Error al ${accion}:`, err);
      alert(`Error al ${accion}: ${err.response?.data?.error || err.message}`);
    }
  };

  const handleVerDetalle = (error) => {
    navigate(`/admin/logs/detalle/${error.id}`);
  };

  const handleRefresh = () => {
    setLoading(true);
    setError(null);
    fetchErrores();

    // Actualizar estadísticas
    api.get('/logs/admin/estadisticas/')
      .then(statsResponse => setEstadisticas(statsResponse))
      .catch(err => console.error('Error al actualizar estadísticas:', err))
      .finally(() => setLoading(false));
  };

  if (loading && !errores.length) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-blue-200">Cargando panel de administración...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex flex-col">
      <header className="relative z-10 p-4 md:p-6 border-b border-white/10 bg-black/40 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="text-blue-200 hover:text-white p-1.5 hover:bg-white/10 rounded-full transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-300" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">Panel de Administración de Errores</h1>
              <p className="text-blue-200">Monitoreo y gestión de errores del sistema</p>
            </div>
          </div>

          <Button
            onClick={handleRefresh}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition flex items-center gap-1"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </Button>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6 overflow-auto">
        <div className="max-w-7xl mx-auto">
          {error && (
            <div className="mb-6 p-4 bg-red-900/20 border border-red-500/30 rounded-xl text-red-200 text-sm">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            </div>
          )}

          {estadisticas && (
            <EstadisticasErrores estadisticas={estadisticas} />
          )}

          <div className="mt-6 space-y-6">
            <FiltrosErrores
              filtros={filtros}
              onFiltroChange={handleFiltroChange}
              onBuscar={handleBuscar}
              onLimpiar={handleLimpiar}
              onExportar={handleExportar}
            />

            <AccionesMasivas
              seleccionados={seleccionados}
              onSeleccionarTodos={handleSeleccionarTodos}
              onAcciones={handleAccionesMasivas}
              totalErrores={errores.length}
              erroresNoVistos={estadisticas?.errores_no_vistos || 0}
              erroresNoResueltos={estadisticas?.errores_no_resueltos || 0}
            />

            {errores.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {errores.map((error) => (
                  <BitacoraErrorCard
                    key={error.id}
                    error={error}
                    seleccionado={seleccionados.includes(error.id)}
                    onToggleSeleccion={handleToggleSeleccion}
                    onClickVer={handleVerDetalle}
                  />
                ))}
              </div>
            ) : (
              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center rounded-full bg-blue-500/20">
                    <Database className="w-8 h-8 text-blue-300" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Sin errores encontrados</h3>
                  <p className="text-blue-200 mb-4">
                    No se encontraron errores que coincidan con los filtros aplicados.
                    Intenta ajustar los criterios de búsqueda o eliminar algunos filtros.
                  </p>
                  <Button
                    onClick={handleLimpiar}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    Limpiar filtros
                  </Button>
                </CardContent>
              </Card>
            )}

            {errores.length > 0 && (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="text-sm text-blue-200">
                  Mostrando {errores.length} de {estadisticas?.total_errores || 0} errores
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    variant="outline"
                    className="text-blue-300 border-blue-500/30"
                  >
                    Anterior
                  </Button>
                  <span className="text-blue-200 text-sm">
                    Página {page} de {totalPages}
                  </span>
                  <Button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    variant="outline"
                    className="text-blue-300 border-blue-500/30"
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-4 text-center text-blue-200/80 text-sm border-t border-white/10">
        <p>© {new Date().getFullYear()} Sistema de Administración de Errores - Portal Ciudadano</p>
      </footer>
    </div>
  );
}