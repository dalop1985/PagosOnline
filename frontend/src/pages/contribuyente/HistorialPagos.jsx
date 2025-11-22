/* src/pages/contribuyente/HistorialPagos.jsx */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { api } from '@/utils/api';
import { FileText, CreditCard, Download, Printer, AlertCircle, Clock, Calendar, Filter, Search, RefreshCw, Loader, ArrowLeft, User, Eye, DollarSign as DollarIcon, Mail as MailIcon, Phone as PhoneIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
 
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function HistorialPagos() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagos, setPagos] = useState([]);
  const [isOnline, setIsOnline] = useState(true);
  const [filters, setFilters] = useState({
    clave_catastral: '',
    fecha_inicio: '',
    fecha_fin: '',
    tipo: 'todos'
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    const unsubscribe = api.onConnectionChange((status) => {
      setIsOnline(status);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // Verificar autenticación
    if (!auth.isAuthenticated() || !auth.isContribuyente()) {
      navigate('/login');
      return;
    }

    fetchPagos();
  }, [navigate, currentPage, filters]);

  const fetchPagos = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: currentPage.toString(),
        page_size: '10',
        ...filters
      });

      const response = await api.get(`/pagos/historial/?${params.toString()}`);

      setPagos(response.results || []);
      setTotalPages(response.total_pages || 1);
      setTotalItems(response.count || 0);

    } catch (err) {
      console.error('Error al cargar historial:', err);

      let errorMessage = 'Error al cargar el historial de pagos';

      if (err.response?.status === 401 || err.response?.status === 403) {
        errorMessage = 'Tu sesión ha expirado. Por favor inicia sesión nuevamente.';
        auth.logout();
        navigate('/login', { replace: true });
      } else if (err.isDbError || err.response?.status === 503) {
        errorMessage = 'Error de conexión a la base de datos. Por favor intenta más tarde.';
      } else if (err.message?.includes('Network Error') || !isOnline) {
        errorMessage = 'No hay conexión a internet. Verifica tu conexión para continuar.';
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
    setCurrentPage(1);
  };

  const handleVerDetalle = (pago) => {
    navigate('/pago-detalle', { state: { pago } });
  };

  const handleDescargarRecibo = async (pagoId) => {
    if (!isOnline) {
      setError('No hay conexión a internet. Verifica tu conexión para descargar documentos.');
      return;
    }

    try {
      const response = await api.get(`/pagos/${pagoId}/recibo/`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `recibo_${pagoId}.pdf`);
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);

    } catch (err) {
      console.error('Error al descargar recibo:', err);
      setError('Error al descargar el recibo. Por favor intenta nuevamente.');
    }
  };

  const handleRefresh = () => {
    setCurrentPage(1);
    fetchPagos();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex flex-col">
      <header className="relative z-10 p-4 md:p-6 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/contribuyente/dashboard')}
              className="text-blue-200 hover:text-white p-1.5 hover:bg-white/10 rounded-full transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
              <span className="text-white font-bold text-xl">SP</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-white">Historial de Pagos</h1>
          </div>
          <Button
            onClick={() => auth.logout() && navigate('/login')}
            variant="ghost"
            className="text-blue-200 hover:text-white hover:bg-white/10"
          >
            <User className="w-5 h-5" />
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

          <Card className="bg-black/30 backdrop-blur-sm border border-white/10 mb-6">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-white">Filtrar Pagos</h2>
                  <p className="text-blue-200 text-sm">Filtra tus pagos por fecha, tipo o clave catastral</p>
                </div>
                <Button
                  onClick={handleRefresh}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  Actualizar
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div>
              <Label htmlFor="clave_catastral" className="text-xs text-blue-200 mb-1">Clave Catastral</Label>
              <Input
                id="clave_catastral"
                value={filters.clave_catastral}
                onChange={(e) => handleFilterChange('clave_catastral', e.target.value)}
                placeholder="Ej: 90201200891401010"
                className="bg-white/5 border-white/20 text-white"
              />
            </div>
            <div>
              <Label htmlFor="fecha_inicio" className="text-xs text-blue-200 mb-1">Fecha Inicio</Label>
              <Input
                id="fecha_inicio"
                type="date"
                value={filters.fecha_inicio}
                onChange={(e) => handleFilterChange('fecha_inicio', e.target.value)}
                className="bg-white/5 border-white/20 text-white"
              />
            </div>
            <div>
              <Label htmlFor="fecha_fin" className="text-xs text-blue-200 mb-1">Fecha Fin</Label>
              <Input
                id="fecha_fin"
                type="date"
                value={filters.fecha_fin}
                onChange={(e) => handleFilterChange('fecha_fin', e.target.value)}
                className="bg-white/5 border-white/20 text-white"
              />
            </div>
            <div>
              <Label htmlFor="tipo" className="text-xs text-blue-200 mb-1">Tipo de Pago</Label>
              <select
                value={filters.tipo}
                onChange={(e) => handleFilterChange('tipo', e.target.value)}
                className="bg-white/5 border border-white/20 text-white rounded-md p-2 w-full"
              >
                <option value="todos">Todos los tipos</option>
                <option value="impuesto_predial">Impuesto Predial</option>
                <option value="licencia">Licencia de Funcionamiento</option>
                <option value="basura">Servicio de Basura</option>
              </select>
            </div>
          </div>

          <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
            <CardHeader className="border-b border-white/10 pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-300" />
                  <h3 className="text-lg font-semibold text-white">Historial de Pagos Realizados</h3>
                </div>
                <div className="text-sm text-blue-200">
                  Total: {totalItems} pagos
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-black/40">
                      <TableHead className="text-blue-200 text-xs font-medium px-4 py-3">Fecha</TableHead>
                      <TableHead className="text-blue-200 text-xs font-medium px-4 py-3">Clave/Número</TableHead>
                      <TableHead className="text-blue-200 text-xs font-medium px-4 py-3">Tipo</TableHead>
                      <TableHead className="text-blue-200 text-xs font-medium px-4 py-3">Serie/Folio</TableHead>
                      <TableHead className="text-blue-200 text-xs font-medium px-4 py-3 text-right">Monto</TableHead>
                      <TableHead className="text-blue-200 text-xs font-medium px-4 py-3 text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8">
                          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                          <p className="mt-2 text-blue-200">Cargando historial de pagos...</p>
                        </TableCell>
                      </TableRow>
                    ) : pagos.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-12">
                          <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center rounded-full bg-blue-500/20">
                            <FileText className="w-8 h-8 text-blue-300" />
                          </div>
                          <h3 className="text-lg font-medium text-white mb-1">No hay pagos registrados</h3>
                          <p className="text-blue-200 mb-4 max-w-md mx-auto">
                            No has realizado ningún pago a través de este portal.
                            Cuando realices tu primer pago, aparecerá aquí tu historial.
                          </p>
                          <Button
                            onClick={() => navigate('/nuevo-tramite')}
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                          >
                            <FileText className="w-4 h-4 mr-1" />
                            Realizar primer pago
                          </Button>
                        </TableCell>
                      </TableRow>
                    ) : (
                      pagos.map((pago) => (
                        <TableRow
                          key={pago.id}
                          className="hover:bg-white/5 transition-colors cursor-pointer"
                          onClick={() => handleVerDetalle(pago)}
                        >
                          <TableCell className="px-4 py-3 text-blue-100 text-sm whitespace-nowrap">
                            {formatDate(pago.fecha_pago, { time: true })}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-blue-100 text-sm font-mono">
                            {pago.clave_catastral || pago.numero_licencia || 'N/A'}
                          </TableCell>
                          <TableCell className="px-4 py-3">
                            <Badge
                              variant={
                                pago.tipo === 'impuesto_predial' ? 'default' :
                                pago.tipo === 'licencia' ? 'secondary' : 'success'
                              }
                              className="text-xs px-2 py-0.5"
                            >
                              {pago.tipo === 'impuesto_predial' && 'Predial'}
                              {pago.tipo === 'licencia' && 'Licencia'}
                              {pago.tipo === 'basura' && 'Basura'}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-4 py-3 text-blue-100 text-sm font-mono">
                            {pago.serie}-{pago.folio}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-right font-bold text-green-300">
                            {formatCurrency(pago.monto_total)}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleVerDetalle(pago);
                                }}
                                className="text-blue-300 hover:text-blue-100 hover:bg-white/10"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDescargarRecibo(pago.id);
                                }}
                                disabled={!isOnline}
                                className="text-green-300 hover:text-green-100 hover:bg-white/10"
                              >
                                <Download className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Paginación */}
              {totalPages > 1 && (
                <div className="border-t border-white/10 px-4 py-3 flex items-center justify-between">
                  <div className="text-sm text-blue-200">
                    Página {currentPage} de {totalPages}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1 || loading}
                      variant="outline"
                      className="text-blue-300 border-blue-500/30 hover:bg-blue-900/20"
                    >
                      Anterior
                    </Button>
                    <Button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages || loading}
                      variant="outline"
                      className="text-blue-300 border-blue-500/30 hover:bg-blue-900/20"
                    >
                      Siguiente
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-gradient-to-br from-blue-900/30 to-black/30 border border-blue-800/30">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                    <DollarIcon className="w-5 h-5 text-blue-300" />
                  </div>
                  <div>
                    <p className="text-xs text-blue-300/80">Total Pagado</p>
                    <p className="text-xl font-bold text-white">
                      {formatCurrency(pagos.reduce((sum, pago) => sum + (pago.monto_total || 0), 0))}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-900/30 to-black/30 border border-green-800/30">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-green-300" />
                  </div>
                  <div>
                    <p className="text-xs text-green-300/80">Pagos Totales</p>
                    <p className="text-xl font-bold text-white">{pagos.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-900/30 to-black/30 border border-purple-800/30">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-purple-300" />
                  </div>
                  <div>
                    <p className="text-xs text-purple-300/80">Último Pago</p>
                    <p className="text-xl font-bold text-white">
                      {pagos.length > 0
                        ? formatDate(pagos[0].fecha_pago, { time: true })
                        : 'N/A'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-4 text-center text-blue-200/80 text-sm border-t border-white/10">
        <p>© {new Date().getFullYear()} Gobierno Municipal de San Pedro. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}