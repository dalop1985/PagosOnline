/* src/pages/contribuyente/DashboardContribuyente.jsx */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { api } from '@/utils/api';
import { FileText, CreditCard, Download, Printer, AlertCircle, Clock, Calendar, Building2, Tag, BarChart3, Users, DollarSign, TrendingUp, ArrowRight, ArrowUpRight, ArrowDownLeft, XCircle as XCircleIcon, Loader, Mail as MailIcon, Phone as PhoneIcon, User, CheckCircle, History as HistoryIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function DashboardContribuyente() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [estadisticas, setEstadisticas] = useState({
    total_pagos: 0,
    total_pagado: 0,
    adeudos_pendientes: 0,
    proximos_vencimientos: []
  });
  const [notificaciones, setNotificaciones] = useState([]);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const unsubscribe = api.onConnectionChange((status) => {
      setIsOnline(status);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Verificar autenticación
        const currentUser = auth.getCurrentUser();
        if (!currentUser || !auth.isContribuyente()) {
          navigate('/login');
          return;
        }

        setLoading(true);
        setError(null);
        setUser(currentUser);

        const historial = await api.get('/pagos/historial/?page=1&page_size=50');
        const totalPagos = historial?.count || 0;
        const totalPagado = (historial?.results || []).reduce((sum, p) => sum + (typeof p.monto_total === 'number' ? p.monto_total : parseFloat(p.monto_total || 0)), 0);
        setEstadisticas({
          total_pagos: totalPagos,
          total_pagado: totalPagado,
          adeudos_pendientes: 0,
          proximos_vencimientos: []
        });

        // Obtener notificaciones
        if (isOnline) {
          try {
            const notifResponse = await api.get('/contacto/notificaciones/');
            setNotificaciones(notifResponse?.notificaciones || []);
          } catch (err) {
            console.warn('No se pudieron cargar notificaciones:', err);
            setNotificaciones([]);
          }
        }

      } catch (err) {
        console.error('Error al cargar datos del dashboard:', err);

        let errorMessage = 'Error al cargar los datos de tu dashboard.';

        if (err.response?.status === 401 || err.response?.status === 403) {
          errorMessage = 'Tu sesión ha expirado. Por favor inicia sesión nuevamente.';
          auth.logout();
          navigate('/login', { replace: true });
        } else if (err.isDbError || err.response?.status === 503) {
          errorMessage = 'Error de conexión a la base de datos. Por favor intenta más tarde.';
        } else if (err.message?.includes('Network Error') || !isOnline) {
          errorMessage = 'Error de conexión. Verifica tu internet e intenta nuevamente.';
        }

        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate, isOnline]);

  const handleLogout = () => {
    auth.logout();
    navigate('/login', { replace: true });
  };

  const handleNuevoTramite = () => {
    navigate('/nuevo-tramite');
  };

  const handleVerHistorial = () => {
    navigate('/historial-pagos');
  };

  const handleVerAdeudos = () => {
    navigate('/detalle-adeudo');
  };

  const handleNotificacionClick = (notificacionId) => {
    // Marcar como leída
    setNotificaciones(prev =>
      prev.map(n => n.id === notificacionId ? { ...n, leido: true } : n)
    );
    navigate(`/notificacion/${notificacionId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-blue-200">Cargando tu dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex flex-col">
      <header className="relative z-10 p-4 md:p-6 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
              <span className="text-white font-bold text-xl">SP</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-white">Dashboard de Contribuyente</h1>
          </div>
          <Button
            onClick={handleLogout}
            variant="ghost"
            className="text-blue-200 hover:text-white hover:bg-white/10"
          >
            <User className="w-5 h-5 mr-1" />
            Cerrar sesión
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

          <div className="mb-6 p-4 bg-blue-900/20 border border-blue-800/30 rounded-lg">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">¡Hola, {user?.full_name || user?.email.split('@')[0]}!</h2>
                <p className="text-blue-200">
                  Bienvenido a tu portal de servicios municipales
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={handleNuevoTramite}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <FileText className="w-4 h-4 mr-1" />
                  Nuevo trámite
                </Button>
                <Button
                  onClick={handleVerHistorial}
                  variant="outline"
                  className="text-blue-300 border-blue-500/30 hover:bg-blue-900/20"
                >
                  <HistoryIcon className="w-4 h-4 mr-1" />
                  Historial
                </Button>
              </div>
            </div>
          </div>

          {/* Estadísticas principales */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard
              title="Total Pagado"
              value={formatCurrency(estadisticas.total_pagado)}
              icon={<DollarSign className="w-6 h-6 text-green-400" />}
              trend={+12.5}
              description="en el último año"
            />
            <StatCard
              title="Adeudos Pendientes"
              value={estadisticas.adeudos_pendientes}
              icon={<FileText className="w-6 h-6 text-amber-400" />}
              trend={-3.2}
              description="respecto al mes anterior"
            />
            <StatCard
              title="Pagos Realizados"
              value={estadisticas.total_pagos}
              icon={<CreditCard className="w-6 h-6 text-blue-400" />}
              trend={+8.7}
              description="en los últimos 6 meses"
            />
            <StatCard
              title="Próximos Vencimientos"
              value={estadisticas.proximos_vencimientos?.length || 0}
              icon={<Calendar className="w-6 h-6 text-red-400" />}
              trend={0}
              description="en los próximos 15 días"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Columna izquierda - Gráficos y estadísticas */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-blue-300" />
                    <h3 className="text-lg font-semibold text-white">Resumen de Pagos</h3>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="h-64 bg-gradient-to-br from-blue-900/30 to-black/30 rounded-lg border border-white/10 flex items-center justify-center">
                    <div className="text-center text-blue-200">
                      <BarChart3 className="w-12 h-12 mx-auto mb-3 text-blue-400/60" />
                      <p>Gráfico de pagos por período</p>
                      <p className="text-sm text-blue-300/80 mt-1">
                        (En desarrollo - Próxima actualización)
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-amber-300" />
                    <h3 className="text-lg font-semibold text-white">Adeudos Pendientes</h3>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  {estadisticas.adeudos_pendientes > 0 ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((item) => (
                        <div
                          key={item}
                          className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition cursor-pointer"
                          onClick={handleVerAdeudos}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                              <Building2 className="w-5 h-5 text-amber-300" />
                            </div>
                            <div>
                              <h4 className="font-medium text-white">
                                {item === 1 ? 'Impuesto Predial 2024' :
                                 item === 2 ? 'Licencia Comercial' : 'Servicio de Basura'}
                              </h4>
                              <p className="text-xs text-amber-200/80">
                                {item === 1 ? 'Clave: 90201200891401010' :
                                 item === 2 ? 'Licencia: LC-2024-001' : 'Cuenta: BAS-2024-001'}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-amber-300">
                              {item === 1 ? '$2,450.00' :
                               item === 2 ? '$1,890.00' : '$350.00'}
                            </p>
                            <p className="text-xs text-red-300 font-medium">
                              Vence: {formatDate(new Date(Date.now() + (item * 3) * 24 * 60 * 60 * 1000))}
                            </p>
                          </div>
                        </div>
                      ))}
                      <Button
                        onClick={handleVerAdeudos}
                        variant="outline"
                        className="w-full mt-2 text-amber-300 border-amber-500/30 hover:bg-amber-900/20"
                      >
                        <ArrowRight className="w-4 h-4 mr-1" />
                        Ver todos los adeudos
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-blue-200">
                      <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center rounded-full bg-green-500/20">
                        <CheckCircle className="w-8 h-8 text-green-300" />
                      </div>
                      <h4 className="text-lg font-medium text-white mb-1">¡Excelente!</h4>
                      <p>No tienes adeudos pendientes. Mantén esta situación al día con tus pagos.</p>
                      <Button
                        onClick={handleNuevoTramite}
                        variant="outline"
                        className="mt-4 text-blue-300 border-blue-500/30 hover:bg-blue-900/20"
                      >
                        <FileText className="w-4 h-4 mr-1" />
                        Realizar nuevo trámite
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Columna derecha - Notificaciones y acciones */}
            <div className="space-y-6">
              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BellIcon className="w-5 h-5 text-blue-300" />
                      <h3 className="text-lg font-semibold text-white">Notificaciones</h3>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-blue-300 hover:text-white hover:bg-white/10"
                    >
                      <XCircleIcon className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  {notificaciones.length > 0 ? (
                    <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                      {notificaciones.map((notificacion) => (
                        <div
                          key={notificacion.id}
                          className={`p-3 rounded-lg cursor-pointer transition ${
                            notificacion.leido
                              ? 'bg-white/5'
                              : 'bg-blue-500/10 border border-blue-500/30'
                          }`}
                          onClick={() => handleNotificacionClick(notificacion.id)}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                              notificacion.tipo === 'recordatorio' ? 'bg-amber-500/20' : 'bg-blue-500/20'
                            }`}>
                              {notificacion.tipo === 'recordatorio' ? (
                                <Clock className="w-4 h-4 text-amber-300" />
                              ) : (
                                <AlertCircle className="w-4 h-4 text-blue-300" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between">
                                <h4 className="font-medium text-white">{notificacion.titulo}</h4>
                                <span className="text-xs text-blue-300/80">
                                  {formatDate(notificacion.fecha, { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className="text-sm text-blue-100 mt-1 line-clamp-2">
                                {notificacion.mensaje}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-blue-200">
                      <div className="w-12 h-12 mx-auto mb-3 flex items-center justify-center rounded-full bg-blue-500/20">
                        <CheckCircle className="w-6 h-6 text-blue-300" />
                      </div>
                      <p>No tienes notificaciones nuevas</p>
                      <p className="text-sm text-blue-300/80 mt-1">
                        Te avisaremos cuando haya recordatorios de pago o actualizaciones importantes
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-green-300" />
                    <h3 className="text-lg font-semibold text-white">Acciones Rápidas</h3>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <QuickActionCard
                      icon={<FileText className="w-5 h-5 text-blue-300" />}
                      title="Nuevo trámite"
                      description="Registra un nuevo adeudo o licencia"
                      onClick={handleNuevoTramite}
                    />
                    <QuickActionCard
                      icon={<FileText className="w-5 h-5 text-amber-300" />}
                      title="Ver adeudos"
                      description="Consulta tus adeudos pendientes"
                      onClick={handleVerAdeudos}
                    />
                    <QuickActionCard
                      icon={<HistoryIcon className="w-5 h-5 text-green-300" />}
                      title="Historial de pagos"
                      description="Revisa tus pagos realizados"
                      onClick={handleVerHistorial}
                    />
                    <QuickActionCard
                      icon={<Download className="w-5 h-5 text-purple-300" />}
                      title="Documentos"
                      description="Descarga tus recibos y facturas"
                      onClick={() => navigate('/historial-pagos')}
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
                        Contacta a nuestros asesores para resolver cualquier duda sobre tus trámites.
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

function StatCard({ title, value, icon, trend, description }) {
  return (
    <Card className="bg-gradient-to-br from-blue-900/20 to-black/20 border border-blue-800/30">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              {icon}
              <h3 className="text-sm font-medium text-blue-200">{title}</h3>
            </div>
            <div className="flex items-baseline gap-2">
              <p className="text-2xl font-bold text-white">{value}</p>
              {trend !== undefined && (
                <span className={`text-xs font-medium ${
                  trend > 0 ? 'text-green-400' : trend < 0 ? 'text-red-400' : 'text-blue-400'
                } flex items-center gap-0.5`}>
                  {trend > 0 ? '+' : ''}{trend}%
                  {trend > 0 ? (
                    <ArrowUpRight className="w-3 h-3" />
                  ) : trend < 0 ? (
                    <ArrowDownLeft className="w-3 h-3" />
                  ) : null}
                </span>
              )}
            </div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
            {icon}
          </div>
        </div>
        <p className="mt-2 text-xs text-blue-300/80">{description}</p>
      </CardContent>
    </Card>
  );
}

function QuickActionCard({ icon, title, description, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left p-3 bg-white/5 rounded-lg hover:bg-white/10 transition border border-white/10 hover:border-blue-500/30"
    >
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
          {icon}
        </div>
        <div>
          <h4 className="font-medium text-white">{title}</h4>
          <p className="text-xs text-blue-200/80 mt-0.5">{description}</p>
        </div>
      </div>
    </button>
  );
}



function BellIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
  );
}