/* src/pages/contribuyente/PagoDetalle.jsx */
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { api } from '@/utils/api';
import { FileText, Download, Printer, Eye, AlertCircle, XCircle, Clock, Calendar, Tag, CheckCircle, QrCode, Landmark, Hash, User, ArrowLeft, Mail as MailIcon, Phone as PhoneIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function PagoDetalle() {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pago, setPago] = useState(null);
  const [downloadLoading, setDownloadLoading] = useState(false);

  useEffect(() => {
    // Verificar autenticación
    if (!auth.isAuthenticated() || !auth.isContribuyente()) {
      navigate('/login');
      return;
    }

    // Verificar que hay datos en el estado
    if (!location.state?.pago) {
      navigate('/historial-pagos');
      return;
    }

    const { pago: pagoData } = location.state;
    setPago(pagoData);

  }, [location.state, navigate]);

  const handleDescargarRecibo = async () => {
    if (!pago) return;

    setDownloadLoading(true);
    setError(null);

    try {
      const response = await api.get(`/pagos/${pago.id}/recibo/`, {
        responseType: 'blob'
      });

      // Crear URL para el blob
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `recibo_${pago.serie}_${pago.folio}.pdf`);
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);

    } catch (err) {
      console.error('Error al descargar recibo:', err);

      let errorMessage = 'Error al descargar el recibo. Por favor intenta nuevamente.';

      if (err.response?.status === 404) {
        errorMessage = 'Recibo no encontrado. Por favor contacta al soporte.';
      } else if (err.isDbError || err.response?.status === 503) {
        errorMessage = 'Error de conexión a la base de datos. Por favor intenta más tarde.';
      } else if (err.message?.includes('Network Error') || !isOnlineState) {
        errorMessage = 'No hay conexión a internet. Verifica tu conexión e intenta nuevamente.';
      }

      setError(errorMessage);
    } finally {
      setDownloadLoading(false);
    }
  };

  const handleVolver = () => {
    navigate('/historial-pagos');
  };

  if (!pago) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-blue-200">Cargando detalles del pago...</p>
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
              onClick={handleVolver}
              className="text-blue-200 hover:text-white p-1.5 hover:bg-white/10 rounded-full transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
              <span className="text-white font-bold text-xl">SP</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-white">Detalle de Pago</h1>
          </div>
          <button
            onClick={() => auth.logout() && navigate('/login')}
            className="text-blue-200 hover:text-white transition p-2 rounded-full hover:bg-white/10"
          >
            <User className="w-5 h-5" />
          </button>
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Detalles principales del pago */}
            <div className="space-y-6">
              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-green-300" />
                      <h3 className="text-lg font-semibold text-white">Comprobante de Pago</h3>
                    </div>
                    <Badge
                      variant={pago.estatus === 'pagado' ? 'success' : 'warning'}
                      className="text-xs px-2 py-0.5"
                    >
                      {pago.estatus === 'pagado' && 'Pagado'}
                      {pago.estatus === 'pendiente' && 'Pendiente'}
                      {pago.estatus === 'fallido' && 'Fallido'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-blue-300/80">Serie</p>
                      <p className="font-bold text-white text-lg">{pago.serie}</p>
                    </div>
                    <div>
                      <p className="text-xs text-blue-300/80">Folio</p>
                      <p className="font-bold text-white text-lg">{pago.folio}</p>
                    </div>
                    <div>
                      <p className="text-xs text-blue-300/80">Fecha de Pago</p>
                      <p className="font-medium text-white">{formatDate(pago.fecha_pago)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-blue-300/80">Método de Pago</p>
                      <p className="font-medium text-white capitalize">{pago.metodo_pago}</p>
                    </div>
                  </div>

                  <div className="bg-green-900/20 border border-green-800/30 rounded-lg p-4 mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-green-200">Total Pagado</h4>
                      <p className="text-2xl font-bold text-green-300">{formatCurrency(pago.monto_total)}</p>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <p className="text-green-300/80">Impuesto Base</p>
                        <p className="font-medium text-green-100">{formatCurrency(pago.impuesto_base)}</p>
                      </div>
                      <div>
                        <p className="text-green-300/80">Actualización</p>
                        <p className="font-medium text-green-100">{formatCurrency(pago.actualizacion)}</p>
                      </div>
                      <div>
                        <p className="text-green-300/80">Recargos</p>
                        <p className="font-medium text-green-100">{formatCurrency(pago.recargos)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium text-white flex items-center gap-2">
                      <Tag className="w-4 h-4 text-blue-300" />
                      Concepto de Pago
                    </h4>
                    <p className="text-blue-100 pl-6">
                      {pago.tipo === 'impuesto_predial' && 'Impuesto Predial - ' + pago.clave_catastral}
                      {pago.tipo === 'licencia' && 'Licencia de Funcionamiento - ' + pago.numero_licencia}
                      {pago.tipo === 'basura' && 'Servicio de Basura - ' + (pago.clave_catastral || pago.numero_licencia)}
                    </p>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                      <p className="text-sm text-green-200">
                        Pago realizado correctamente y registrado en el sistema municipal
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-blue-400 flex-shrink-0" />
                      <p className="text-sm text-blue-200">
                        Este comprobante tiene validez fiscal y puede ser descargado en cualquier momento desde tu historial
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <User className="w-5 h-5 text-blue-300" />
                    <h3 className="text-lg font-semibold text-white">Información del Contribuyente</h3>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-blue-300/80">Nombre Completo</p>
                      <p className="font-medium text-white">{pago.nombre_contribuyente}</p>
                    </div>
                    <div>
                      <p className="text-xs text-blue-300/80">RFC</p>
                      <p className="font-medium text-white">{pago.rfc_contribuyente || 'No proporcionado'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-blue-300/80">Clave Catastral</p>
                      <p className="font-medium text-white font-mono">{pago.clave_catastral || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-blue-300/80">Número de Licencia</p>
                      <p className="font-medium text-white font-mono">{pago.numero_licencia || 'N/A'}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Acciones y documentos */}
            <div className="space-y-6">
              <Card className="bg-gradient-to-br from-green-900/30 to-black/30 border border-green-800/50">
                <CardHeader className="border-b border-green-800/30 pb-4">
                  <div className="flex items-center gap-2">
                    <Download className="w-5 h-5 text-green-300" />
                    <h3 className="text-lg font-semibold text-white">Documentos Fiscales</h3>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <DocumentActionCard
                      icon={<FileText className="w-5 h-5 text-blue-300" />}
                      title="Recibo de Pago"
                      description="Comprobante de pago con sellos digitales"
                      onClick={handleDescargarRecibo}
                      disabled={downloadLoading}
                      loading={downloadLoading}
                      available={true}
                    />

                    <DocumentActionCard
                      icon={<FileText className="w-5 h-5 text-purple-300" />}
                      title="Factura Electrónica"
                      description="CFDI con validez fiscal ante el SAT"
                      onClick={() => {}}
                      disabled={true}
                      available={false}
                      tooltip="Próximamente disponible"
                    />

                    <DocumentActionCard
                      icon={<FileText className="w-5 h-5 text-amber-300" />}
                      title="XML de Factura"
                      description="Archivo XML para contabilidad"
                      disabled={true}
                      available={false}
                      tooltip="Próximamente disponible"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-amber-300" />
                    <h3 className="text-lg font-semibold text-white">Información Adicional</h3>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <InfoItem
                      icon={<Tag className="w-4 h-4 text-blue-300" />}
                      label="Referencia de Pago"
                      value={pago.referencia_pago || 'N/A'}
                    />
                    <InfoItem
                      icon={<QrCode className="w-4 h-4 text-blue-300" />}
                      label="Código QR"
                      value={pago.codigo_barras || 'N/A'}
                      className="font-mono text-xs"
                    />
                    <InfoItem
                      icon={<Landmark className="w-4 h-4 text-blue-300" />}
                      label="Banco"
                      value={pago.banco || 'N/A'}
                    />
                    <InfoItem
                      icon={<Hash className="w-4 h-4 text-blue-300" />}
                      label="Número de Transacción"
                      value={pago.numero_transaccion || 'N/A'}
                    />
                    <InfoItem
                      icon={<CheckCircle className="w-4 h-4 text-blue-300" />}
                      label="Autorización"
                      value={pago.autorizacion || 'N/A'}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-blue-900/30 to-indigo-900/30 border border-blue-800/30">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                      <PhoneIcon className="w-4 h-4 text-blue-300" />
                    </div>
                    <div>
                      <h4 className="font-medium text-white mb-1">¿Necesitas ayuda?</h4>
                      <p className="text-sm text-blue-100 mb-2">
                        Contacta a nuestros asesores para resolver cualquier duda sobre tus pagos o comprobantes.
                      </p>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2">
                          <PhoneIcon className="w-3 h-3 text-blue-300" />
                          <span className="text-blue-200">(984) 871-0000</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MailIcon className="w-3 h-3 text-blue-300" />
                          <span className="text-blue-200">recaudacion@sanpedro.gob.mx</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-3 h-3 text-blue-300" />
                          <span className="text-blue-200">Lun-Vie 8:00 - 18:00 hrs</span>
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

function DocumentActionCard({ icon, title, description, onClick, disabled, loading, available, tooltip }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || !available}
      className={`w-full text-left p-3 rounded-lg transition ${
        available
          ? disabled
            ? 'bg-white/10 cursor-not-allowed'
            : 'bg-white/5 hover:bg-white/10 border border-white/10 hover:border-blue-500/30'
          : 'bg-gray-800/50 cursor-not-allowed opacity-70'
      }`}
      title={tooltip}
    >
      <div className="flex items-start gap-3">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
          available ? 'bg-blue-500/20' : 'bg-gray-700/50'
        }`}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <h4 className={`font-medium ${
              available ? 'text-white' : 'text-gray-400'
            }`}>{title}</h4>
            {loading && (
              <div className="ml-2">
                <Loader className="w-4 h-4 animate-spin text-blue-400" />
              </div>
            )}
          </div>
          <p className={`text-xs mt-0.5 ${
            available ? 'text-blue-200/80' : 'text-gray-500'
          }`}>
            {description}
          </p>
        </div>
      </div>
    </button>
  );
}

function InfoItem({ icon, label, value, className = "" }) {
  return (
    <div className="flex items-start gap-2">
      <div className="mt-0.5">
        {icon}
      </div>
      <div>
        <p className="text-xs text-blue-300/80">{label}</p>
        <p className={`font-medium text-white ${className}`}>{value}</p>
      </div>
    </div>
  );
}