/* src/components/logs/EstadisticasErrores.jsx */
import { useEffect, useState } from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import {
  BarChart3, TrendingUp, AlertCircle, CheckCircle,
  Clock, ArrowUpRight, ArrowDownLeft, User, Eye, PieChart
} from 'lucide-react';

export default function EstadisticasErrores({ estadisticas }) {
  const [charts, setCharts] = useState(null);

  useEffect(() => {
    if (!charts) {
      import('recharts')
        .then(mod => setCharts(mod))
        .catch(() => {});
    }
  }, [charts]);

  // Datos para el gráfico de barras - Errores por nivel
  const dataNiveles = estadisticas?.estadisticas_nivel?.map(estad => ({
    nivel: estad.nivel,
    cantidad: estad.total,
    porcentaje: ((estad.total / estadisticas.total_errores) * 100).toFixed(1)
  })) || [];

  // Datos para el gráfico circular - Errores por módulo
  const dataModulos = estadisticas?.estadisticas_modulo?.map((estad, index) => ({
    name: estad.modulo,
    value: estad.total,
    percent: ((estad.total / estadisticas.total_errores) * 100).toFixed(1)
  })) || [];

  // Datos para el gráfico de línea - Tendencia de errores
  const dataTendencia = [
    { dia: 'Lun', errores: 12 },
    { dia: 'Mar', errores: 8 },
    { dia: 'Mié', errores: 15 },
    { dia: 'Jue', errores: 6 },
    { dia: 'Vie', errores: 22 },
    { dia: 'Sáb', errores: 4 },
    { dia: 'Dom', errores: 3 }
  ];

  // Colores para los gráficos
  const COLORS = {
    CRITICAL: '#f87171',
    ERROR: '#fca5a5',
    WARNING: '#fbbf24',
    INFO: '#34d399',
    DEBUG: '#60a5fa'
  };

  const MODULO_COLORS = ['#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

  return (
    <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          <BarChart3 className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-bold text-white">Estadísticas de Errores</h2>
        </div>
        <p className="text-sm text-blue-200">
          Análisis detallado de errores del sistema en las últimas 24 horas
        </p>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <StatCard
            title="Errores Totales"
            value={estadisticas?.total_errores || 0}
            icon={<BarChart3 className="w-5 h-5 text-blue-400" />}
            trend={+12}
            description="en las últimas 24h"
          />
          <StatCard
            title="No Vistos"
            value={estadisticas?.errores_no_vistos || 0}
            icon={<Eye className="w-5 h-5 text-amber-400" />}
            trend={-5}
            description="requieren atención"
          />
          <StatCard
            title="Críticos"
            value={dataNiveles.find(d => d.nivel === 'CRITICAL')?.cantidad || 0}
            icon={<AlertCircle className="w-5 h-5 text-red-400" />}
            trend={+8}
            description="necesitan acción inmediata"
          />
          <StatCard
            title="Resueltos"
            value={estadisticas?.total_errores - (estadisticas?.errores_no_resueltos || 0)}
            icon={<CheckCircle className="w-5 h-5 text-green-400" />}
            trend={+15}
            description="en las últimas 24h"
          />
          <StatCard
            title="Tiempo Promedio"
            value="4.2m"
            icon={<Clock className="w-5 h-5 text-purple-400" />}
            description="tiempo de resolución"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-md font-semibold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-300" />
              Errores por Nivel de Severidad
          </h3>
          <div className="h-80">
            {charts ? (
              <charts.ResponsiveContainer width="100%" height="100%">
                <charts.BarChart data={dataNiveles} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <charts.CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <charts.XAxis
                    dataKey="nivel"
                    stroke="#9ca3af"
                    tick={{ fill: '#9ca3af', fontSize: 12 }}
                  />
                  <charts.YAxis
                    stroke="#9ca3af"
                    tick={{ fill: '#9ca3af', fontSize: 12 }}
                  />
                  <charts.Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(17, 24, 39, 0.9)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '8px'
                    }}
                    labelStyle={{ color: '#f3f4f6' }}
                    cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                  />
                  <charts.Legend
                    wrapperStyle={{ paddingTop: '10px' }}
                    formatter={(value) => (
                      <span style={{ color: '#9ca3af', fontSize: '12px' }}>{value}</span>
                    )}
                  />
                  <charts.Bar
                    dataKey="cantidad"
                    fill="#3b82f6"
                    radius={[4, 4, 0, 0]}
                    label={{
                      position: 'top',
                      fill: '#f3f4f6',
                      fontSize: 12,
                      formatter: (value) => value > 0 ? value : ''
                    }}
                  >
                    {dataNiveles.map((entry, index) => (
                      <charts.Cell
                        key={`cell-${index}`}
                        fill={COLORS[entry.nivel] || '#3b82f6'}
                        stroke={COLORS[entry.nivel] ? `${COLORS[entry.nivel]}cc` : '#60a5fa'}
                      />
                    ))}
                  </charts.Bar>
                </charts.BarChart>
              </charts.ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-blue-200">Cargando gráfico...</div>
            )}
          </div>
        </div>

          <div className="space-y-4">
            <h3 className="text-md font-semibold text-white flex items-center gap-2">
              <PieChart className="w-4 h-4 text-purple-300" />
              Errores por Módulo del Sistema
            </h3>
            <div className="h-80 flex items-center justify-center">
              {dataModulos.length > 0 ? (
                charts ? (
                  <charts.ResponsiveContainer width="100%" height="100%">
                    <charts.PieChart>
                      <charts.Pie
                        data={dataModulos}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        fill="#8884d8"
                        paddingAngle={2}
                        dataKey="value"
                        labelLine={false}
                      >
                        {dataModulos.map((entry, index) => (
                          <charts.Cell
                            key={`cell-${index}`}
                            fill={MODULO_COLORS[index % MODULO_COLORS.length]}
                            stroke={`${MODULO_COLORS[index % MODULO_COLORS.length]}cc`}
                          />
                        ))}
                      </charts.Pie>
                      <charts.Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(17, 24, 39, 0.9)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          borderRadius: '8px'
                        }}
                        labelStyle={{ color: '#f3f4f6' }}
                      />
                      <charts.Legend
                        verticalAlign="bottom"
                        height={36}
                        formatter={(value) => (
                          <span style={{ color: '#9ca3af', fontSize: '12px' }}>{value}</span>
                        )}
                      />
                    </charts.PieChart>
                  </charts.ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-blue-200">Cargando gráfico...</div>
                )
              ) : (
                <div className="text-center text-blue-300">
                  <AlertCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No hay datos de errores por módulo disponibles</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <h3 className="text-md font-semibold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-300" />
            Tendencia de Errores - Últimos 7 días
          </h3>
          <div className="h-60 bg-black/20 rounded-lg border border-white/10 p-4">
            {charts ? (
              <charts.ResponsiveContainer width="100%" height="100%">
                <charts.LineChart data={dataTendencia} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <charts.CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <charts.XAxis
                    dataKey="dia"
                    stroke="#9ca3af"
                    tick={{ fill: '#9ca3af', fontSize: 12 }}
                  />
                  <charts.YAxis
                    stroke="#9ca3af"
                    tick={{ fill: '#9ca3af', fontSize: 12 }}
                  />
                  <charts.Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(17, 24, 39, 0.9)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '8px'
                    }}
                    labelStyle={{ color: '#f3f4f6' }}
                    cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                  />
                  <charts.Legend
                    wrapperStyle={{ paddingTop: '10px' }}
                    formatter={(value) => (
                      <span style={{ color: '#9ca3af', fontSize: '12px' }}>{value}</span>
                    )}
                  />
                  <charts.Line
                    type="monotone"
                    dataKey="errores"
                    stroke="#ef4444"
                    strokeWidth={2}
                    dot={{ fill: '#ef4444', stroke: '#f87171', strokeWidth: 2 }}
                    activeDot={{ r: 8 }}
                  />
                </charts.LineChart>
              </charts.ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-blue-200">Cargando gráfico...</div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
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
                  trend > 0 ? 'text-red-400' : 'text-green-400'
                } flex items-center gap-0.5`}>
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
        </div>
        <p className="mt-2 text-xs text-blue-300/80">{description}</p>
      </CardContent>
    </Card>
  );
}