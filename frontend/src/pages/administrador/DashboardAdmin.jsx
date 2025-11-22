/* src/pages/administrador/DashboardAdmin.jsx */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { api } from '@/utils/api';
import { FileText, BarChart3, Users, DollarSign, AlertCircle, Database, Search, Calendar, CheckCircle, Clock, ArrowUpRight, ArrowDownLeft, User, RefreshCw, Eye, LogOut, Loader } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function DashboardAdmin() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [estadisticas, setEstadisticas] = useState(null);
  const [pagosRecientes, setPagosRecientes] = useState([]);
  const [erroresRecientes, setErroresRecientes] = useState([]);
  const [eventosProximos, setEventosProximos] = useState([]);
  const [charts, setCharts] = useState(null);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout/', {});
    } catch (e) {}
    auth.logout();
    navigate('/login');
  };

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

        if (!charts) {
          try {
            const mod = await import('recharts');
            setCharts(mod);
          } catch (_) {}
        }

        // Obtener estadísticas generales
        const statsResponse = await api.get('/logs/admin/estadisticas/');
        setEstadisticas(statsResponse);

        // Obtener pagos recientes
        const pagosResponse = await api.get('/pagos/historial/?page=1&page_size=5');
        setPagosRecientes(pagosResponse.results || []);

        // Obtener errores recientes
        const erroresResponse = await api.get('/logs/admin/errores/?page=1&page_size=5&visto=no');
        setErroresRecientes(erroresResponse.results || []);

        // Obtener eventos próximos
        setEventosProximos([
          {
            id: 1,
            titulo: 'Revisión de adeudos vencidos',
            fecha: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
            tipo: 'revision',
            prioridad: 'alta'
          },
          {
            id: 2,
            titulo: 'Actualización de tasas INPC',
            fecha: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
            tipo: 'actualizacion',
            prioridad: 'media'
          },
          {
            id: 3,
            titulo: 'Mantenimiento programado',
            fecha: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            tipo: 'mantenimiento',
            prioridad: 'baja'
          }
        ]);

      } catch (err) {
        console.error('Error al cargar datos del dashboard:', err);
        if (err && (err.isAuthError === true)) {
          navigate('/login');
          return;
        }
        setError(err.message || 'Error al cargar los datos del dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const getIconForModule = (modulo) => {
    if (!modulo) return <Code className="w-4 h-4 text-blue-300" />;

    if (modulo.includes('pagos') || modulo.includes('payment')) {
      return <DollarSign className="w-4 h-4 text-green-300" />;
    } else if (modulo.includes('auth') || modulo.includes('user')) {
      return <User className="w-4 h-4 text-blue-300" />;
    } else if (modulo.includes('adeudos') || modulo.includes('debt')) {
      return <FileText className="w-4 h-4 text-amber-300" />;
    } else if (modulo.includes('database') || modulo.includes('db')) {
      return <Database className="w-4 h-4 text-purple-300" />;
    } else {
      return <AlertCircle className="w-4 h-4 text-red-300" />;
    }
  };

  const getTrendColor = (trend) => {
    return trend > 0 ? 'text-green-400' : 'text-red-400';
  };

  const [inpcLoading, setInpcLoading] = useState(false);
  const [inpcResult, setInpcResult] = useState(null);
  const [inpcError, setInpcError] = useState(null);
  const [csvInpcFile, setCsvInpcFile] = useState(null);
  const [csvTasasFile, setCsvTasasFile] = useState(null);
  const [startYear, setStartYear] = useState(2010);
  const [endYear, setEndYear] = useState(new Date().getFullYear());
  const [csvInpcText, setCsvInpcText] = useState('');
  const [csvTasasText, setCsvTasasText] = useState('');
  const [inpcTextError, setInpcTextError] = useState(null);
  const [tasasTextError, setTasasTextError] = useState(null);
  const [inpcPreview, setInpcPreview] = useState([]);
  const [tasasPreview, setTasasPreview] = useState([]);
  const downloadInpcTemplate = () => {
    const lines = [
      '# anio,mes,valor',
      '2021,11,116.884',
      '2021,12,117.308',
      '2024,10,136.828',
      '2024,11,137.424',
      '2024,12,137.949'
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'plantilla_inpc.csv';
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };
  const downloadTasasTemplate = () => {
    const lines = [
      '# anio,mes,tasa_mensual,tasa_anual',
      '2024,10,1.50,18.00',
      '2024,11,1.50,18.00',
      '2024,12,1.50,18.00',
      '2025,01,1.50,18.00',
      '2025,02,1.50,18.00'
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'plantilla_tasas.csv';
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  useEffect(() => {
    const validateInpc = () => {
      if (!csvInpcText.trim()) {
        setInpcTextError(null);
        setInpcPreview([]);
        return;
      }
      const lines = csvInpcText.split(/\r?\n/).filter(l => l.trim() && !l.trim().startsWith('#'));
      const preview = [];
      for (let i = 0; i < lines.length; i++) {
        const parts = lines[i].split(',').map(p => p.trim());
        if (parts.length !== 3) {
          setInpcTextError(`Línea ${i + 1} inválida`);
          setInpcPreview([]);
          return;
        }
        const anio = Number(parts[0]);
        const mes = Number(parts[1]);
        const valor = Number(parts[2]);
        if (!Number.isFinite(anio) || !Number.isFinite(mes) || !Number.isFinite(valor)) {
          setInpcTextError(`Línea ${i + 1} contiene valores no numéricos`);
          setInpcPreview([]);
          return;
        }
        if (mes < 1 || mes > 12) {
          setInpcTextError(`Mes fuera de rango en línea ${i + 1}`);
          setInpcPreview([]);
          return;
        }
        if (anio < startYear || anio > endYear) {
          setInpcTextError(`Año fuera del rango en línea ${i + 1}`);
          setInpcPreview([]);
          return;
        }
        if (preview.length < 5) {
          preview.push({ anio, mes, valor });
        }
      }
      setInpcTextError(null);
      setInpcPreview(preview);
    };

    validateInpc();
  }, [csvInpcText, startYear, endYear]);

  useEffect(() => {
    const validateTasas = () => {
      if (!csvTasasText.trim()) {
        setTasasTextError(null);
        setTasasPreview([]);
        return;
      }
      const lines = csvTasasText.split(/\r?\n/).filter(l => l.trim() && !l.trim().startsWith('#'));
      const preview = [];
      for (let i = 0; i < lines.length; i++) {
        const parts = lines[i].split(',').map(p => p.trim());
        if (parts.length !== 4) {
          setTasasTextError(`Línea ${i + 1} inválida`);
          setTasasPreview([]);
          return;
        }
        const anio = Number(parts[0]);
        const mes = Number(parts[1]);
        const tasa_m = Number(parts[2]);
        const tasa_a = Number(parts[3]);
        if (!Number.isFinite(anio) || !Number.isFinite(mes) || !Number.isFinite(tasa_m) || !Number.isFinite(tasa_a)) {
          setTasasTextError(`Línea ${i + 1} contiene valores no numéricos`);
          setTasasPreview([]);
          return;
        }
        if (mes < 1 || mes > 12) {
          setTasasTextError(`Mes fuera de rango en línea ${i + 1}`);
          setTasasPreview([]);
          return;
        }
        if (anio < startYear || anio > endYear) {
          setTasasTextError(`Año fuera del rango en línea ${i + 1}`);
          setTasasPreview([]);
          return;
        }
        if (preview.length < 5) {
          preview.push({ anio, mes, tasa_m, tasa_a });
        }
      }
      setTasasTextError(null);
      setTasasPreview(preview);
    };

    validateTasas();
  }, [csvTasasText, startYear, endYear]);

  const handleActualizarInpc = async () => {
    try {
      setInpcLoading(true);
      setInpcError(null);
      const payload = new FormData();
      payload.append('start_year', String(startYear));
      payload.append('end_year', String(endYear));
      if (csvInpcFile) payload.append('csv_inpc_file', csvInpcFile);
      if (csvTasasFile) payload.append('csv_tasas_file', csvTasasFile);
      if (csvInpcText?.trim()) payload.append('csv_inpc_text', csvInpcText.trim());
      if (csvTasasText?.trim()) payload.append('csv_tasas_text', csvTasasText.trim());
      const res = await api.post('/adeudos/admin/actualizar-inpc-tasas/', payload);
      setInpcResult(res);
    } catch (err) {
      setInpcError(err.response?.data?.error || 'Error al actualizar INPC y tasas');
    } finally {
      setInpcLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-blue-200">Cargando dashboard administrativo...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex flex-col">
      <header className="relative z-10 p-4 md:p-6 border-b border-white/10 bg-black/40 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-blue-300" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">Dashboard Administrativo</h1>
              <p className="text-blue-200">Panel de control y monitoreo del sistema</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm text-blue-200">Última actualización:</p>
              <p className="text-xs text-blue-300 font-mono">
                {format(new Date(), "dd MMM yyyy HH:mm:ss", { locale: es })}
              </p>
            </div>
          <Button
            onClick={() => window.location.reload()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition flex items-center gap-1"
          >
            <RefreshCw className="w-4 h-4" />
            Actualizar
          </Button>
          <Button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition flex items-center gap-1"
          >
            <LogOut className="w-4 h-4" />
            Cerrar sesión
          </Button>
        </div>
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

          {/* Estadísticas generales */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard
              title="Total de Pagos"
              value={estadisticas?.total_pagos || 0}
              icon={<DollarSign className="w-6 h-6 text-green-400" />}
              trend={+15.3}
              description="en el último mes"
            />
            <StatCard
              title="Usuarios Activos"
              value={estadisticas?.usuarios_activos || 0}
              icon={<Users className="w-6 h-6 text-blue-400" />}
              trend={+8.2}
              description="en las últimas 24h"
            />
            <StatCard
              title="Adeudos Pendientes"
              value={estadisticas?.adeudos_pendientes || 0}
              icon={<FileText className="w-6 h-6 text-amber-400" />}
              trend={-3.5}
              description="reducción del 3.5%"
            />
            <StatCard
              title="Errores del Sistema"
              value={estadisticas?.errores_24h || 0}
              icon={<AlertCircle className="w-6 h-6 text-red-400" />}
              trend={-12.1}
              description="comparado con ayer"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Gráfico de pagos */}
            <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
              <CardHeader className="border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-green-300" />
                  <h3 className="text-lg font-semibold text-white">Pagos Recientes</h3>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <div className="h-80">
                  {charts ? (
                    <charts.ResponsiveContainer width="100%" height="100%">
                      <charts.BarChart data={generatePaymentData()} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <charts.CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <charts.XAxis
                          dataKey="dia"
                          stroke="#9ca3af"
                          tick={{ fill: '#9ca3af', fontSize: 12 }}
                        />
                        <charts.YAxis
                          stroke="#9ca3af"
                          tick={{ fill: '#9ca3af', fontSize: 12 }}
                          label={{
                            value: 'Monto (MXN)',
                            angle: -90,
                            position: 'insideLeft',
                            fill: '#9ca3af',
                            fontSize: 12
                          }}
                        />
                        <charts.Tooltip
                          contentStyle={{
                            backgroundColor: 'rgba(17, 24, 39, 0.9)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '8px'
                          }}
                          labelStyle={{ color: '#f3f4f6' }}
                          cursor={{ fill: 'rgba(34, 197, 94, 0.1)' }}
                        />
                        <charts.Legend
                          wrapperStyle={{ paddingTop: '10px' }}
                          formatter={(value) => (
                            <span style={{ color: '#9ca3af', fontSize: '12px' }}>{value}</span>
                          )}
                        />
                        <charts.Bar
                          dataKey="monto_total"
                          name="Total Pagado"
                          fill="#22c55e"
                          radius={[4, 4, 0, 0]}
                          label={{
                            position: 'top',
                            fill: '#f3f4f6',
                            fontSize: 11,
                            formatter: (value) => value > 0 ? `$${value}` : ''
                          }}
                        />
                      </charts.BarChart>
                    </charts.ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-blue-200">Cargando gráfico...</div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Lista de pagos recientes */}
            <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
              <CardHeader className="border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-300" />
                  <h3 className="text-lg font-semibold text-white">Últimos Pagos Realizados</h3>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                  {pagosRecientes.length > 0 ? (
                    pagosRecientes.map((pago) => (
                      <div
                        key={pago.id}
                        className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition cursor-pointer"
                        onClick={() => navigate(`/admin/pagos/detalle/${pago.id}`)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                            <DollarSign className="w-5 h-5 text-green-300" />
                          </div>
                          <div>
                            <p className="font-medium text-white">{pago.nombre_contribuyente}</p>
                            <p className="text-xs text-blue-200">
                              {pago.tipo === 'impuesto_predial' ? 'Impuesto Predial' :
                               pago.tipo === 'licencia' ? 'Licencia' : 'Servicio'}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-green-300">${pago.monto_total.toFixed(2)}</p>
                          <p className="text-xs text-blue-200">
                            {format(new Date(pago.fecha_pago), "dd MMM HH:mm", { locale: es })}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-blue-200">
                      No hay pagos recientes disponibles
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Errores recientes */}
            <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
              <CardHeader className="border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-300" />
                  <h3 className="text-lg font-semibold text-white">Errores Recientes</h3>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                  {erroresRecientes.length > 0 ? (
                    erroresRecientes.map((error) => (
                      <div
                        key={error.id}
                        className="flex items-start justify-between p-3 bg-red-900/10 rounded-lg border border-red-800/30"
                      >
                        <div className="flex-1">
                          <div className="flex items-start gap-3">
                            <div className="mt-1">
                              {getIconForModule(error.modulo)}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium text-white line-clamp-1">{error.mensaje}</h4>
                                <Badge variant="destructive" className="text-xs px-2 py-0.5">
                                  {error.nivel}
                                </Badge>
                              </div>
                              <p className="text-xs text-red-200/80 line-clamp-1">
                                Módulo: {error.modulo}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end">
                          <p className="text-xs text-red-300 font-mono">
                            {format(new Date(error.timestamp), "HH:mm:ss", { locale: es })}
                          </p>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/admin/logs/detalle/${error.id}`)}
                            className="mt-2 text-red-300 border-red-500/30 hover:bg-red-900/20"
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            Ver
                          </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-red-200">
                      No hay errores recientes sin resolver
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
              <CardHeader className="border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-purple-300" />
                  <h3 className="text-lg font-semibold text-white">Actualización INPC y Tasas</h3>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm text-blue-200 mb-1">Archivo CSV INPC</label>
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      onChange={(e) => setCsvInpcFile(e.target.files?.[0] || null)}
                      className="block w-full text-sm text-blue-100 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border file:border-white/20 file:text-sm file:bg-white/10 file:text-blue-200 hover:file:bg-white/20"
                    />
                    <div className="mt-2">
                      <Button variant="outline" className="text-blue-300 border-blue-500/30" onClick={downloadInpcTemplate}>
                        Descargar plantilla INPC
                      </Button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-blue-200 mb-1">Archivo CSV Tasas</label>
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      onChange={(e) => setCsvTasasFile(e.target.files?.[0] || null)}
                      className="block w-full text-sm text-blue-100 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border file:border-white/20 file:text-sm file:bg-white/10 file:text-blue-200 hover:file:bg-white/20"
                    />
                    <div className="mt-2">
                      <Button variant="outline" className="text-purple-300 border-purple-500/30" onClick={downloadTasasTemplate}>
                        Descargar plantilla Tasas
                      </Button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-blue-200 mb-1">Pegar CSV INPC</label>
                    <textarea
                      value={csvInpcText}
                      onChange={(e) => setCsvInpcText(e.target.value)}
                      rows={6}
                      placeholder="anio,mes,valor"
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                    />
                    {inpcTextError && (
                      <div className="mt-2 text-xs text-red-300">{inpcTextError}</div>
                    )}
                    {!inpcTextError && inpcPreview.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {inpcPreview.map((p, idx) => (
                          <Badge key={idx} className="bg-blue-600/30 text-blue-100 border border-blue-500/30">
                            {p.anio}-{String(p.mes).padStart(2,'0')}: {p.valor}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm text-blue-200 mb-1">Pegar CSV Tasas</label>
                    <textarea
                      value={csvTasasText}
                      onChange={(e) => setCsvTasasText(e.target.value)}
                      rows={6}
                      placeholder="anio,mes,tasa_mensual,tasa_anual"
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                    />
                    {tasasTextError && (
                      <div className="mt-2 text-xs text-red-300">{tasasTextError}</div>
                    )}
                    {!tasasTextError && tasasPreview.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {tasasPreview.map((p, idx) => (
                          <Badge key={idx} className="bg-purple-600/30 text-purple-100 border border-purple-500/30">
                            {p.anio}-{String(p.mes).padStart(2,'0')}: {p.tasa_m}%/{p.tasa_a}%
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm text-blue-200 mb-1">Año inicio</label>
                    <input
                      type="number"
                      min="2000"
                      max={new Date().getFullYear()}
                      value={startYear}
                      onChange={(e) => setStartYear(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-blue-200 mb-1">Año fin</label>
                    <input
                      type="number"
                      min="2000"
                      max={new Date().getFullYear()}
                      value={endYear}
                      onChange={(e) => setEndYear(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    onClick={handleActualizarInpc}
                    disabled={inpcLoading || !!inpcTextError || !!tasasTextError}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition flex items-center gap-1"
                  >
                    {inpcLoading ? (
                      <span className="flex items-center gap-1">
                        <Loader className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" />
                        Actualizando...
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <RefreshCw className="w-4 h-4" />
                        Ejecutar actualización
                      </span>
                    )}
                  </Button>
                </div>
                {inpcError && (
                  <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-200 text-sm">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      <p>{inpcError}</p>
                    </div>
                  </div>
                )}
                {inpcResult && (
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-3 bg-white/5 rounded-lg">
                      <p className="text-blue-200 text-sm">INPC creados</p>
                      <p className="text-white text-lg font-semibold">{inpcResult.inpc_creados}</p>
                    </div>
                    <div className="p-3 bg-white/5 rounded-lg">
                      <p className="text-blue-200 text-sm">Tasas creadas</p>
                      <p className="text-white text-lg font-semibold">{inpcResult.tasas_creadas}</p>
                    </div>
                    <div className="p-3 bg-white/5 rounded-lg">
                      <p className="text-blue-200 text-sm">INPC total</p>
                      <p className="text-white text-lg font-semibold">{inpcResult.inpc_total}</p>
                    </div>
                    <div className="p-3 bg-white/5 rounded-lg">
                      <p className="text-blue-200 text-sm">Tasas total</p>
                      <p className="text-white text-lg font-semibold">{inpcResult.tasas_total}</p>
                    </div>
                  </div>
                )}
                {inpcResult && inpcResult.faltantes_inpc && inpcResult.faltantes_inpc.length > 0 && (
                  <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-200 text-sm">
                    <p className="font-medium">Meses INPC faltantes:</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {inpcResult.faltantes_inpc.slice(0, 24).map((f, idx) => (
                        <Badge key={idx} className="bg-amber-600/30 text-amber-100 border border-amber-500/30">
                          {f.anio}-{String(f.mes).padStart(2, '0')}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Próximos eventos */}
            <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
              <CardHeader className="border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-amber-300" />
                  <h3 className="text-lg font-semibold text-white">Próximos Eventos</h3>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                  {eventosProximos.length > 0 ? (
                    eventosProximos.map((evento) => (
                      <div
                        key={evento.id}
                        className="flex items-start justify-between p-3 bg-amber-900/10 rounded-lg border border-amber-800/30"
                      >
                        <div className="flex-1">
                          <div className="flex items-start gap-3">
                            <div className="mt-1">
                              {evento.tipo === 'revision' && <Search className="w-5 h-5 text-amber-300" />}
                              {evento.tipo === 'actualizacion' && <RefreshCw className="w-5 h-5 text-blue-300" />}
                              {evento.tipo === 'mantenimiento' && <Database className="w-5 h-5 text-purple-300" />}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium text-white">{evento.titulo}</h4>
                                <Badge
                                  variant={evento.prioridad === 'alta' ? 'destructive' :
                                          evento.prioridad === 'media' ? 'warning' : 'secondary'}
                                  className="text-xs px-2 py-0.5"
                                >
                                  {evento.prioridad.toUpperCase()}
                                </Badge>
                              </div>
                              <p className="text-xs text-amber-200/80">
                                {format(evento.fecha, "dd MMMM yyyy 'a las' HH:mm", { locale: es })}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end">
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-2 text-amber-300 border-amber-500/30 hover:bg-amber-900/20"
                          >
                            <Calendar className="w-3 h-3 mr-1" />
                            Programar
                          </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-amber-200">
                      No hay eventos programados próximamente
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-4 text-center text-blue-200/80 text-sm border-t border-white/10">
        <p>© {new Date().getFullYear()} Dashboard Administrativo - Portal Ciudadano</p>
      </footer>
    </div>
  );
}

function getTrendColor(trend) {
  return trend > 0 ? 'text-red-400' : 'text-green-400';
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
              <p className="text-2xl font-bold text-white">{value.toLocaleString()}</p>
              {trend !== undefined && (
                <span className={`text-xs font-medium ${getTrendColor(trend)} flex items-center gap-0.5`}>
                  {trend > 0 ? '+' : ''}{trend}%
                  {trend > 0 ? (
                    <ArrowUpRight className="w-3 h-3" />
                  ) : (
                    <ArrowDownLeft className="w-3 h-3" />
                  )}
                </span>
              )}
            </div>
          </div>
          <div className="w-12 h-12 rounded-lg bg-blue-500/20 flex items-center justify-center">
            {icon}
          </div>
        </div>
        <p className="mt-2 text-xs text-blue-300/80">{description}</p>
      </CardContent>
    </Card>
  );
}

// Datos de ejemplo para el gráfico de pagos
function generatePaymentData() {
  const hoy = new Date();
  const data = [];

  for (let i = 6; i >= 0; i--) {
    const fecha = new Date();
    fecha.setDate(hoy.getDate() - i);

    data.push({
      dia: format(fecha, "EEE", { locale: es }),
      monto_total: Math.floor(Math.random() * 50000) + 10000,
      conteo_pagos: Math.floor(Math.random() * 15) + 1
    });
  }

  return data;
}