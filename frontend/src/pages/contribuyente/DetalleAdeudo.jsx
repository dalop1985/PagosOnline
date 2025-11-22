/* src/pages/contribuyente/DetalleAdeudo.jsx */
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { api } from '@/utils/api';
import { FileText, CreditCard, Download, Printer, AlertCircle, Clock, Calendar, Building2, Tag, CheckCircle, XCircle, Loader } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate, formatPeriod } from '@/lib/utils';

export default function DetalleAdeudo() {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adeudo, setAdeudo] = useState(null);
  const [paseCaja, setPaseCaja] = useState(null);
  const [isOnline, setIsOnline] = useState(api.isOnline());
  const [generandoPase, setGenerandoPase] = useState(false);
  const [periodosSeleccionados, setPeriodosSeleccionados] = useState([]);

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

    // Verificar que hay datos en el estado
    if (!location.state?.resultadoBusqueda) {
      navigate('/nuevo-tramite');
      return;
    }

    const { resultadoBusqueda } = location.state;
    setAdeudo(resultadoBusqueda);

    // Si es predial, seleccionar todos los periodos por defecto
    if (resultadoBusqueda.tipo === 'impuesto_predial' && resultadoBusqueda.datos.detalles_periodos) {
      setPeriodosSeleccionados(
        resultadoBusqueda.datos.detalles_periodos.map((periodo, index) => index)
      );
    }

  }, [location.state, navigate]);

  const togglePeriodo = (index) => {
    setPeriodosSeleccionados(prev =>
      prev.includes(index)
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  const calcularTotalSeleccionado = () => {
    if (!adeudo || !adeudo.datos.detalles_periodos) return 0;

    if (adeudo.tipo === 'licencia_funcionamiento') {
      return adeudo.datos.total_a_pagar || 0;
    }

    return adeudo.datos.detalles_periodos
      .filter((_, index) => periodosSeleccionados.includes(index))
      .reduce((sum, periodo) => sum + (periodo.total || 0), 0);
  };

  const generarPaseCaja = async () => {
    if (!isOnline) {
      setError('No hay conexión a internet. Verifica tu conexión para generar el pase de caja.');
      return;
    }

    if (adeudo.tipo === 'impuesto_predial' && periodosSeleccionados.length === 0) {
      setError('Por favor selecciona al menos un periodo para generar el pase de caja.');
      return;
    }

    setGenerandoPase(true);
    setError(null);

    try {
      let response;

      if (adeudo.tipo === 'impuesto_predial') {
        // Obtener solo los periodos seleccionados
        const periodosSeleccionadosData = adeudo.datos.detalles_periodos
          .filter((_, index) => periodosSeleccionados.includes(index))
          .map(periodo => {
            // Extraer el número del trimestre del texto
            const trimMatch = periodo.periodo.match(/Trimestre (\d)/i);
            const trimestre = trimMatch ? parseInt(trimMatch[1]) : 1;

            return {
              anio: periodo.anio,
              trimestre: trimestre,
              importe_original: periodo.importe_original,
              monto_actualizacion: periodo.monto_actualizacion,
              monto_recargos: periodo.monto_recargos,
              total: periodo.total
            };
          });

        const payload = {
          tipo: 'predial',
          clave_catastral: adeudo.datos.clave_catastral,
          periodos: periodosSeleccionadosData,
          total_a_pagar: calcularTotalSeleccionado()
        };

        response = await api.post('/pagos/generar-pase-caja/', payload);
      } else {
        const payload = {
          tipo: 'licencia',
          numero_licencia: adeudo.datos.numero_licencia,
          total_a_pagar: adeudo.datos.total_a_pagar
        };

        response = await api.post('/pagos/generar-pase-caja/', payload);
      }

      if (response.serie && response.folio) {
        setPaseCaja(response);
      } else {
        throw new Error('Respuesta inválida del servidor');
      }

    } catch (err) {
      console.error('Error al generar pase de caja:', err);

      let errorMessage = 'Error al generar el pase de caja. Por favor intenta nuevamente.';

      if (err.response?.status === 400) {
        errorMessage = err.response.data.error || 'Error en los datos proporcionados.';
      } else if (err.isDbError || err.response?.status === 503) {
        errorMessage = 'Error de conexión a la base de datos. Por favor intenta más tarde.';
      } else if (err.message?.includes('Network Error') || !isOnline) {
        errorMessage = 'Error de conexión. Verifica tu internet e intenta nuevamente.';
      }

      setError(errorMessage);
    } finally {
      setGenerandoPase(false);
    }
  };

  const descargarPDF = () => {
    if (!paseCaja) return;

    // En un entorno real, esto llamaría a una API para generar el PDF
    // Por ahora, simulamos la descarga
    const pdfUrl = '/recibo_pago.pdf'; // URL simulada

    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = `pase_caja_${paseCaja.serie}_${paseCaja.folio}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const volverATramites = () => {
    navigate('/nuevo-tramite');
  };

  const totalSeleccionado = calcularTotalSeleccionado();

  if (!adeudo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-blue-200">Cargando detalles del adeudo...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex flex-col">
      <header className="relative z-10 p-4 md:p-6 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button
              onClick={volverATramites}
              className="text-blue-200 hover:text-white p-1.5 hover:bg-white/10 rounded-full transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
              <span className="text-white font-bold text-xl">SP</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-white">Detalle de Adeudo</h1>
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

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Columna izquierda - Detalles del adeudo */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    {adeudo.tipo === 'impuesto_predial' ? (
                      <Building2 className="w-5 h-5 text-blue-300" />
                    ) : (
                      <FileText className="w-5 h-5 text-green-300" />
                    )}
                    <h3 className="text-lg font-semibold text-white">
                      {adeudo.tipo === 'impuesto_predial' ? 'Impuesto Predial' : 'Licencia de Funcionamiento'}
                    </h3>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  {adeudo.tipo === 'impuesto_predial' ? (
                    <div className="space-y-4">
                      <div className="bg-blue-900/20 border border-blue-800/30 rounded-lg p-4">
                        <h4 className="font-medium text-blue-200 mb-2 flex items-center gap-2">
                          <Tag className="w-4 h-4" />
                          Información del Predio
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-blue-300">Propietario:</span>
                            <span className="text-white font-medium">{adeudo.datos.nombre_contribuyente}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-blue-300">Dirección:</span>
                            <span className="text-white">{adeudo.datos.direccion_inmueble}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-blue-300">Clave Catastral:</span>
                            <span className="text-white font-mono">{adeudo.datos.clave_catastral}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-blue-300">Valor Catastral:</span>
                            <span className="text-white">{formatCurrency(adeudo.datos.valor_catastral)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h4 className="font-medium text-white flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-blue-300" />
                          Periodos Pendientes
                          <Badge variant="warning" className="text-xs">
                            {adeudo.datos.detalles_periodos?.length || 0} periodos
                          </Badge>
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {adeudo.datos.detalles_periodos?.map((periodo, index) => {
                            const isSelected = periodosSeleccionados.includes(index);
                            const isPaid = periodo.pagado;

                            return (
                              <button
                                key={index}
                                onClick={() => !isPaid && togglePeriodo(index)}
                                disabled={isPaid}
                                className={`p-3 rounded-lg text-left transition-all ${
                                  isPaid
                                    ? 'bg-gray-800/50 border border-gray-700/50 cursor-not-allowed opacity-70'
                                    : isSelected
                                      ? 'bg-green-900/30 border-2 border-green-500'
                                      : 'bg-black/20 hover:bg-white/5'
                                }`}
                              >
                                <div className="flex items-start justify-between">
                                  <div>
                                    <div className="font-medium text-white">
                                      {periodo.anio} | {formatPeriod(periodo.periodo)}
                                    </div>
                                    {isPaid && (
                                      <div className="mt-1 flex items-center gap-1 text-xs text-green-400">
                                        <CheckCircle className="w-3 h-3" />
                                        <span>Pagado</span>
                                      </div>
                                    )}
                                  </div>
                                  <div className="text-right">
                                    <div className="font-bold text-green-300">
                                      {formatCurrency(periodo.total)}
                                    </div>
                                    {!isPaid && (
                                      <div className="text-xs text-blue-300/80 mt-0.5">
                                        {isSelected ? 'Seleccionado' : 'No seleccionado'}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {!isPaid && (
                                  <div className="mt-2 text-xs text-blue-200 space-y-0.5">
                                    <div className="flex justify-between">
                                      <span>Impuesto:</span>
                                      <span>{formatCurrency(periodo.importe_original)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span>Actualización:</span>
                                      <span className="text-amber-300">{formatCurrency(periodo.monto_actualizacion)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span>Recargos:</span>
                                      <span className="text-red-300">{formatCurrency(periodo.monto_recargos)}</span>
                                    </div>
                                  </div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="bg-green-900/20 border border-green-800/30 rounded-lg p-4">
                        <h4 className="font-medium text-green-200 mb-2 flex items-center gap-2">
                          <Tag className="w-4 h-4" />
                          Información de la Licencia
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-green-300">Comercio:</span>
                            <span className="text-white font-medium">{adeudo.datos.nombre_razon_social}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-green-300">Propietario:</span>
                            <span className="text-white">{adeudo.datos.nombre_contribuyente}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-green-300">Dirección:</span>
                            <span className="text-white">{adeudo.datos.direccion_establecimiento}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-green-300">Giro:</span>
                            <span className="text-white">{adeudo.datos.giro_comercial}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-green-300">Número de Licencia:</span>
                            <span className="text-white font-mono">{adeudo.datos.numero_licencia}</span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-amber-900/20 border border-amber-800/30 rounded-lg p-4">
                        <h4 className="font-medium text-amber-200 mb-2 flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          Información de Vigencia
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-amber-300">Expedición:</span>
                            <span className="text-white">{formatDate(adeudo.datos.fecha_expedicion)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-amber-300">Vencimiento:</span>
                            <span className="text-white">{formatDate(adeudo.datos.fecha_vencimiento)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-amber-300">Estado:</span>
                            <Badge
                              variant={adeudo.datos.estatus === 'activa' ? 'success' : 'warning'}
                              className="text-xs"
                            >
                              {adeudo.datos.estatus === 'activa' && 'Activa'}
                              {adeudo.datos.estatus === 'vencida' && 'Vencida'}
                              {adeudo.datos.estatus === 'suspendida' && 'Suspendida'}
                              {adeudo.datos.estatus === 'cancelada' && 'Cancelada'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {paseCaja ? (
                <Card className="bg-gradient-to-r from-green-900/30 to-black/30 border border-green-800/50">
                  <CardHeader className="border-b border-green-800/30 pb-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-300" />
                      <h3 className="text-lg font-semibold text-white">Pase de Caja Generado</h3>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                      <div>
                        <p className="text-xs text-green-300/80">Serie</p>
                        <p className="font-bold text-white text-lg">{paseCaja.serie}</p>
                      </div>
                      <div>
                        <p className="text-xs text-green-300/80">Folio</p>
                        <p className="font-bold text-white text-lg">{paseCaja.folio}</p>
                      </div>
                      <div>
                        <p className="text-xs text-green-300/80">Fecha</p>
                        <p className="font-bold text-white text-lg">
                          {formatDate(paseCaja.fecha_generacion)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-green-300/80">Vence</p>
                        <p className="font-bold text-white text-lg">
                          {formatDate(paseCaja.fecha_vencimiento)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col sm:flex-row gap-3">
                      <Button
                        onClick={descargarPDF}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        Descargar PDF
                      </Button>
                      <Button
                        variant="outline"
                        className="flex-1 text-green-300 border-green-500/30 hover:bg-green-900/20"
                      >
                        <Printer className="w-4 h-4 mr-1" />
                        Imprimir
                      </Button>
                      <Button
                        onClick={() => navigate('/historial-pagos')}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        <FileText className="w-4 h-4 mr-1" />
                        Ver historial
                      </Button>
                    </div>

                    <div className="mt-4 p-3 bg-black/30 rounded-lg text-xs text-green-200/80 border border-green-800/30">
                      <p>
                        <strong>Importante:</strong> Este pase de caja tiene validez por 15 días naturales.
                        Debes realizar el pago antes de la fecha de vencimiento para evitar recargos adicionales.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                  <CardHeader className="border-b border-white/10 pb-4">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-blue-300" />
                      <h3 className="text-lg font-semibold text-white">Generar Pase de Caja</h3>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4">
                    <div className="space-y-4">
                      <div className="bg-blue-900/20 border border-blue-800/30 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertCircle className="w-4 h-4 text-blue-300" />
                          <h4 className="font-medium text-blue-200">Importante</h4>
                        </div>
                        <p className="text-sm text-blue-100">
                          {adeudo.tipo === 'impuesto_predial'
                            ? 'Selecciona los periodos que deseas pagar y genera tu pase de caja para realizar el pago en ventanilla o en línea.'
                            : 'Este pase de caja te permitirá realizar el pago de tu licencia de funcionamiento en las oficinas municipales o a través de los medios de pago en línea.'}
                        </p>
                      </div>

                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-300 mb-1">
                          {formatCurrency(totalSeleccionado)}
                        </div>
                        <p className="text-sm text-blue-200">
                          {adeudo.tipo === 'impuesto_predial'
                            ? `Total para ${periodosSeleccionados.length} de ${adeudo.datos.detalles_periodos?.length || 0} periodos`
                            : 'Monto total a pagar'}
                        </p>
                      </div>

                      <Button
                        onClick={generarPaseCaja}
                        disabled={!isOnline || generandoPase ||
                          (adeudo.tipo === 'impuesto_predial' && periodosSeleccionados.length === 0)}
                        className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg transition-all"
                      >
                        {generandoPase ? (
                          <span className="flex items-center justify-center">
                            <Loader className="animate-spin w-5 h-5 mr-2" />
                            Generando pase...
                          </span>
                        ) : (
                          <span className="flex items-center justify-center">
                            <FileText className="w-5 h-5 mr-2" />
                            Generar Pase de Caja
                          </span>
                        )}
                      </Button>

                      {!isOnline && (
                        <div className="mt-3 p-2 text-xs text-yellow-200 text-center bg-yellow-900/20 border border-yellow-800/30 rounded-lg">
                          Necesitas conexión a internet para generar el pase de caja
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Columna derecha - Acciones y recordatorios */}
            <div className="space-y-6">
              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-amber-300" />
                    <h3 className="text-lg font-semibold text-white">Recordatorios</h3>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-4">
                    <div className="p-3 bg-amber-900/20 border border-amber-800/30 rounded-lg">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-300 mt-0.5 flex-shrink-0" />
                        <div className="text-sm text-amber-100">
                          <strong className="text-amber-200">Pago oportuno:</strong>{' '}
                          Realiza tu pago antes de la fecha de vencimiento para evitar recargos adicionales.
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-blue-900/20 border border-blue-800/30 rounded-lg">
                      <div className="flex items-start gap-2">
                        <Calendar className="w-4 h-4 text-blue-300 mt-0.5 flex-shrink-0" />
                        <div className="text-sm text-blue-100">
                          <strong className="text-blue-200">Vencimiento:</strong>{' '}
                          {adeudo.tipo === 'impuesto_predial'
                            ? 'Los pagos mensuales vencen el último día de cada mes'
                            : `Esta licencia vence el ${formatDate(adeudo.datos.fecha_vencimiento)}`}
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-purple-900/20 border border-purple-800/30 rounded-lg">
                      <div className="flex items-start gap-2">
                        <FileText className="w-4 h-4 text-purple-300 mt-0.5 flex-shrink-0" />
                        <div className="text-sm text-purple-100">
                          <strong className="text-purple-200">Documentación:</strong>{' '}
                          Lleva tu identificación oficial y este pase de caja a las oficinas de Recaudación.
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-300" />
                    <h3 className="text-lg font-semibold text-white">Otras Opciones</h3>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <Button
                      variant="outline"
                      className="w-full text-blue-300 border-blue-500/30 hover:bg-blue-900/20 justify-start"
                      onClick={() => navigate('/historial-pagos')}
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      Ver historial de pagos
                    </Button>

                    <Button
                      variant="outline"
                      className="w-full text-green-300 border-green-500/30 hover:bg-green-900/20 justify-start"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Descargar estado de cuenta
                    </Button>

                    <Button
                      variant="outline"
                      className="w-full text-amber-300 border-amber-500/30 hover:bg-amber-900/20 justify-start"
                    >
                      <Clock className="w-4 h-4 mr-2" />
                      Programar pago automático
                    </Button>

                    <Button
                      variant="outline"
                      className="w-full text-red-300 border-red-500/30 hover:bg-red-900/20 justify-start"
                    >
                      <AlertCircle className="w-4 h-4 mr-2" />
                      Reportar inconsistencia
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-blue-900/30 to-indigo-900/30 border border-blue-800/30">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                      <Phone className="w-4 h-4 text-blue-300" />
                    </div>
                    <div>
                      <h4 className="font-medium text-white mb-1">¿Necesitas ayuda?</h4>
                      <p className="text-sm text-blue-100 mb-2">
                        Contacta a nuestros asesores para resolver cualquier duda sobre tus adeudos.
                      </p>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2">
                          <Phone className="w-3 h-3 text-blue-300" />
                          <span className="text-blue-200">(984) 871-0000</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="w-3 h-3 text-blue-300" />
                          <span className="text-blue-200">recaudacion@sanpedro.gob.mx</span>
                        </div>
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
        <p>© {new Date().getFullYear()} Gobierno Municipal de San Pedro. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}