// src/pages/contribuyente/NuevoTramite.jsx (COMPLETO - Corregido)
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/utils/api';
import { auth } from '@/utils/auth';
import BusquedaTramiteForm from "../../components/tramites/BusquedaTramiteForm";
import InformacionPredial from "../../components/tramites/InformacionPredial";
import InformacionLicencia from "../../components/tramites/InformacionLicencia";
import {
  Building2, LogOut, User, Settings, FileText, Clock, Search, Download,
  AlertCircle, Loader, Database, RefreshCw
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

export default function NuevoTramite() {
  const navigate = useNavigate();
  const [resultadoBusqueda, setResultadoBusqueda] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isOnline, setIsOnline] = useState(api.isOnline());
  const [dbError, setDbError] = useState(false);

  useEffect(() => {
    const unsubscribe = api.onConnectionChange((status) => {
      setIsOnline(status);
      if (!status) {
        setDbError(false);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = auth.getCurrentUser();
        if (!currentUser || !auth.isContribuyente()) {
          navigate('/login', { replace: true });
          return;
        }

        // Verificar si la sesión es válida
        const isValid = await auth.refreshUser();
        if (!isValid) {
          auth.logout();
          navigate('/login', { replace: true });
          return;
        }

        setUser(currentUser);
      } catch (err) {
        console.error('Error al verificar autenticación:', err);
        api.logError(err, {
          modulo: 'frontend.contribuyente.nuevo_tramite',
          action: 'check_auth'
        });
        auth.logout();
        navigate('/login', { replace: true });
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [navigate]);

  const handleLogout = () => {
    auth.logout();
    navigate('/login', { replace: true });
  };

  const handleAgregarTramite = () => {
    if (!resultadoBusqueda) return;
    navigate('/detalle-adeudo', { state: resultadoBusqueda });
  };

  const descargarPDF = () => {
    if (!resultadoBusqueda || resultadoBusqueda.tipo !== 'impuesto_predial') return;

    if (!isOnline) {
      setError('No hay conexión a internet. Verifica tu conexión para descargar el PDF.');
      return;
    }

    setError(null);
    const clave = resultadoBusqueda.datos.clave_catastral;
    const url = `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/adeudos/documento/impuesto_predial/${clave}/`;

    try {
      window.open(url, '_blank');
    } catch (err) {
      console.error('Error al abrir PDF:', err);
      setError('Error al abrir el documento PDF. Intenta nuevamente.');
      api.logError(err, {
        modulo: 'frontend.contribuyente.nuevo_tramite',
        action: 'descargar_pdf',
        clave_catastral: clave
      });
    }
  };

  const handleDbError = () => {
    setDbError(true);
    setError('Error de conexión a la base de datos. Por favor intenta nuevamente.');
  };

  const handleRetry = async () => {
    setDbError(false);
    setError(null);
    // Forzar una nueva verificación de conexión
    try {
      await api.get('/config/municipio/', { ignoreNetworkErrors: true });
      setDbError(false);
    } catch (err) {
      if (err.isDbError || err.response?.status === 503) {
        setDbError(true);
        setError('El servicio de base de datos sigue sin estar disponible. Por favor intenta más tarde.');
      } else {
        setError('Error al intentar reconectar. Verifica tu conexión a internet.');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-blue-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-blue-200">Verificando sesión...</p>
        </div>
      </div>
    );
  }

  if (error && dbError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex flex-col">
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: `url("image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.1'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}></div>

        <header className="relative z-10 p-4 md:p-6 border-b border-white/10">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                <span className="text-white font-bold text-xl">TQ</span>
              </div>
              <h1 className="text-xl md:text-2xl font-bold text-white">Portal Ciudadano Tulum</h1>
            </div>
            <button onClick={handleLogout} className="text-blue-200 hover:text-white transition p-2 rounded-full hover:bg-white/10">
              <User className="w-5 h-5" />
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center relative z-10 p-4">
          <div className="max-w-md w-full bg-red-900/20 backdrop-blur-lg rounded-2xl border border-red-500/30 p-6 text-center">
            <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center rounded-full bg-red-500/20">
              <Database className="w-8 h-8 text-red-300" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Error de conexión a la base de datos</h2>
            <p className="text-red-200 mb-4">
              No podemos conectarnos a nuestra base de datos en este momento.
              Por favor intenta nuevamente más tarde.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={handleRetry}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
              >
                <RefreshCw className="w-4 h-4" />
                Reintentar
              </button>
              <button
                onClick={() => navigate('/historial-pagos')}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition"
              >
                <FileText className="w-4 h-4" />
                Ver historial
              </button>
            </div>
          </div>
        </main>

        <footer className="relative z-10 py-4 text-center text-blue-200/80 text-sm border-t border-white/10">
          <p>© {new Date().getFullYear()} Gobierno Municipal de Tulum. Todos los derechos reservados.</p>
        </footer>
      </div>
    );
  }

  if (!user) return null;

  const menuItems = [
    { name: 'Nuevo Trámite', icon: Building2, action: () => navigate('/nuevo-tramite') },
    { name: 'Historial de Pagos', icon: FileText, action: () => navigate('/historial-pagos') },
    { name: 'Próximos Pagos', icon: Clock, action: () => {} },
    { name: 'Perfil', icon: Settings, action: () => navigate('/perfil') },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex flex-col">
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: `url("image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.1'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}></div>

      <header className="relative z-10 p-4 md:p-6 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
              <span className="text-white font-bold text-xl">TQ</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-white">Portal Ciudadano Tulum</h1>
          </div>
          <button onClick={handleLogout} className="text-blue-200 hover:text-white transition p-2 rounded-full hover:bg-white/10" title="Cerrar sesión">
            <User className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 flex relative z-10">
        <aside className="w-full md:w-64 lg:w-72 bg-black/20 backdrop-blur-sm border-r border-white/10 p-4 md:p-6 flex flex-col">
          <nav className="space-y-2 mb-8">
            {menuItems.map((item, index) => (
              <button
                key={index}
                onClick={item.action}
                className="w-full flex items-center gap-3 p-3 rounded-xl text-left text-blue-100 hover:bg-white/10 hover:text-white transition"
              >
                <item.icon className="w-5 h-5" />
                <span>{item.name}</span>
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-white/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                <User className="w-5 h-5 text-blue-300" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Mi cuenta</p>
                <p className="text-xs text-blue-200 truncate">{user.email}</p>
              </div>
            </div>
            <div className="text-xs space-y-1 text-blue-200 mb-4">
              <p><span className="text-blue-300">Nombre:</span> {user.full_name || user.email.split('@')[0]}</p>
              {user.rfc && <p><span className="text-blue-300">RFC:</span> {user.rfc}</p>}
              {user.curp && <p><span className="text-blue-300">CURP:</span> {user.curp}</p>}
              <p><span className="text-blue-300">Teléfono:</span> {user.telefono || 'No registrado'}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 w-full p-2 text-red-300 hover:text-red-100 hover:bg-red-500/10 rounded-lg transition text-left"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm">Cerrar Sesión</span>
            </button>
          </div>
        </aside>

        <div className="flex-1 p-4 md:p-6 overflow-auto">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-4 mb-6">
              <h1 className="text-2xl font-bold text-white">Nuevo Trámite</h1>
              {!isOnline && (
                <Badge variant="warning" className="flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Sin conexión
                </Badge>
              )}
            </div>

            {!isOnline && (
              <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl text-yellow-200 text-sm">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <p>Estás trabajando sin conexión. Algunas funcionalidades pueden estar limitadas.</p>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-200 text-sm">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <p>{error}</p>
                </div>
              </div>
            )}

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 p-6 mb-8">
              <div className="flex items-center gap-2 mb-4">
                <Search className="w-5 h-5 text-blue-300" />
                <h2 className="text-xl font-semibold text-white">Búsqueda de Adeudos</h2>
              </div>
              <BusquedaTramiteForm onResultado={setResultadoBusqueda} />
              <div className="mt-6 text-sm text-blue-200">
                <p>
                  ¿No conoces tu Clave Catastral?{' '}
                  <a href="#" className="text-blue-300 hover:underline">Consulta aquí</a>
                </p>
              </div>
            </div>

            {resultadoBusqueda && (
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 p-4 mb-6">
                {resultadoBusqueda.tipo === 'impuesto_predial' ? (
                  <InformacionPredial
                    datos={resultadoBusqueda.datos}
                    onAgregar={handleAgregarTramite}
                  />
                ) : (
                  <InformacionLicencia
                    datos={resultadoBusqueda.datos}
                    onAgregar={handleAgregarTramite}
                  />
                )}

                {/* Desglose numérico */}
                {resultadoBusqueda.tipo === 'impuesto_predial' && resultadoBusqueda.datos.detalles_periodos && (
                  <div className="mt-4 text-sm text-white">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      <div className="bg-blue-900/30 p-2 rounded text-center">
                        <p className="text-xs text-blue-200">Total Impuesto</p>
                        <p className="font-medium">${resultadoBusqueda.datos.detalles_periodos.reduce((sum, p) => sum + (p.importe_original || 0), 0).toFixed(2)}</p>
                      </div>
                      <div className="bg-amber-900/30 p-2 rounded text-center">
                        <p className="text-xs text-amber-200">Total Actualización</p>
                        <p className="font-medium">${resultadoBusqueda.datos.detalles_periodos.reduce((sum, p) => sum + (p.monto_actualizacion || 0), 0).toFixed(2)}</p>
                      </div>
                      <div className="bg-red-900/30 p-2 rounded text-center">
                        <p className="text-xs text-red-200">Total Recargos</p>
                        <p className="font-medium">${resultadoBusqueda.datos.detalles_periodos.reduce((sum, p) => sum + (p.monto_recargos || 0), 0).toFixed(2)}</p>
                      </div>
                      <div className="bg-green-900/30 p-2 rounded text-center">
                        <p className="text-xs text-green-200">Total a Pagar</p>
                        <p className="font-bold text-lg">${resultadoBusqueda.datos.total_a_pagar?.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tabla detallada */}
                {resultadoBusqueda.tipo === 'impuesto_predial' && resultadoBusqueda.datos.detalles_periodos && (
                  <Tabs defaultValue="desglose" className="mt-4">
                    <TabsList>
                      <TabsTrigger value="desglose">Desglose</TabsTrigger>
                      <TabsTrigger value="historial">Historial</TabsTrigger>
                    </TabsList>
                    <TabsContent value="desglose">
                      <div className="overflow-x-auto">
                        <table className="min-w-full text-xs">
                          <thead className="bg-black/20">
                            <tr>
                              <th className="px-2 py-1 text-left text-blue-200">Periodo</th>
                              <th className="px-2 py-1 text-right text-blue-200">Concepto</th>
                              <th className="px-2 py-1 text-right text-blue-200">Monto</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/10">
                            {resultadoBusqueda.datos.detalles_periodos.map((item, idx) => (
                              <React.Fragment key={idx}>
                                <tr>
                                  <td rowSpan="3" className="px-2 py-1 text-white align-top">{item.anio} | {item.periodo}</td>
                                  <td className="px-2 py-1 text-right text-blue-100">Impuesto + Actualización</td>
                                  <td className="px-2 py-1 text-right text-white font-medium">
                                    ${(Number(item.importe_original || 0) + Number(item.monto_actualizacion || 0)).toFixed(2)}
                                  </td>
                                </tr>
                                <tr>
                                  <td className="px-2 py-1 text-right text-red-300">Recargos</td>
                                  <td className="px-2 py-1 text-right text-red-300 font-medium">
                                    ${Number(item.monto_recargos || 0).toFixed(2)}
                                  </td>
                                </tr>
                                <tr className="border-t border-white/10">
                                  <td className="px-2 py-1 text-right text-green-300 font-bold">Total del Periodo</td>
                                  <td className="px-2 py-1 text-right text-green-300 font-bold">
                                    ${Number(item.total).toFixed(2)}
                                  </td>
                                </tr>
                              </React.Fragment>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </TabsContent>
                    <TabsContent value="historial">
                      <div className="text-center py-8 text-blue-200">
                        <p>No hay historial de pagos para esta clave catastral</p>
                      </div>
                    </TabsContent>
                  </Tabs>
                )}

                <div className="mt-6 flex gap-2">
                  <button
                    onClick={handleAgregarTramite}
                    disabled={!isOnline}
                    className={`flex-1 h-10 text-sm rounded-xl font-semibold transition ${
                      isOnline ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-500/50 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {!isOnline ? (
                      <span className="flex items-center justify-center gap-1">
                        <AlertCircle className="w-4 h-4" />
                        Sin conexión
                      </span>
                    ) : (
                      'Agregar a Trámites'
                    )}
                  </button>
                  {resultadoBusqueda.tipo === 'impuesto_predial' && (
                    <button
                      onClick={descargarPDF}
                      disabled={!isOnline}
                      className={`h-10 px-3 text-sm rounded-xl font-semibold flex items-center gap-1 transition ${
                        isOnline ? 'bg-gray-600 text-white hover:bg-gray-700' : 'bg-gray-500/50 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      {!isOnline ? (
                        <AlertCircle className="w-4 h-4" />
                      ) : (
                        <>
                          <Download className="w-4 h-4" />
                          PDF
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 p-6">
              <div className="text-sm text-blue-200">
                <p>
                  Para dudas o aclaración de su adeudo escríbanos a{' '}
                  <a href="#" className="text-blue-300 hover:underline">Dirección de Recaudación Inmobiliaria</a>{' '}
                  o llámenos al (984) 871-0000
                </p>
                <p className="mt-4 text-center">
                  <a href="#" className="text-blue-300 hover:underline">Aviso de privacidad</a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-4 text-center text-blue-200/80 text-sm border-t border-white/10">
        <p>© {new Date().getFullYear()} Gobierno Municipal de Tulum. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}