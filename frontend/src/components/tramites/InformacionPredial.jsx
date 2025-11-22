/* src/components/tramites/InformacionPredial.jsx */
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate, formatPeriod } from '@/lib/utils';
import { Download, Printer, AlertCircle, Calendar, Building2, Tag } from 'lucide-react';

export default function InformacionPredial({ datos, onAgregar }) {
  const [periodosSeleccionados, setPeriodosSeleccionados] = useState([]);

  const togglePeriodo = (periodo) => {
    setPeriodosSeleccionados(prev =>
      prev.includes(periodo)
        ? prev.filter(p => p !== periodo)
        : [...prev, periodo]
    );
  };

  const calcularTotalSeleccionado = () => {
    if (!datos.detalles_periodos) return 0;

    if (periodosSeleccionados.length === 0) {
      return datos.total_a_pagar;
    }

    return datos.detalles_periodos
      .filter(periodo => periodosSeleccionados.includes(`${periodo.anio}-${periodo.periodo}`))
      .reduce((sum, periodo) => sum + periodo.total, 0);
  };

  const totalSeleccionado = calcularTotalSeleccionado();

  return (
    <div className="space-y-6">
      {/* Información del contribuyente */}
      <div className="bg-blue-900/20 border border-blue-800 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-blue-300" />
          </div>
          <div>
            <h3 className="font-bold text-white">{datos.nombre_contribuyente}</h3>
            <p className="text-blue-200 text-sm">{datos.direccion_inmueble}</p>
            <div className="flex items-center gap-2 mt-1 text-xs text-blue-300">
              <Tag className="w-3 h-3" />
              <span>Clave Catastral: {datos.clave_catastral}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Periodos pendientes */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-300" />
            Periodos Pendientes
          </h3>
          <Badge variant="warning" className="text-xs">
            {datos.detalles_periodos?.length || 0} periodos
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {datos.detalles_periodos?.map((periodo, index) => {
            const periodoId = `${periodo.anio}-${periodo.periodo}`;
            const isSelected = periodosSeleccionados.includes(periodoId);

            return (
              <button
                key={index}
                onClick={() => togglePeriodo(periodoId)}
                className={`p-3 rounded-lg text-left transition-all ${
                  isSelected
                    ? 'bg-green-900/30 border-2 border-green-500'
                    : 'bg-black/20 hover:bg-white/5'
                }`}
              >
                <div className="font-medium text-white">
                  {periodo.anio} | {formatPeriod(periodo.periodo)}
                </div>
                <div className="text-sm space-y-1 mt-2">
                  <div className="flex justify-between">
                    <span className="text-blue-200">Impuesto:</span>
                    <span className="text-white font-medium">{formatCurrency(periodo.importe_original)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-200">Actualización:</span>
                    <span className="text-amber-300 font-medium">{formatCurrency(periodo.monto_actualizacion)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-red-200">Recargos:</span>
                    <span className="text-red-300 font-medium">{formatCurrency(periodo.monto_recargos)}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-white/10 mt-1 font-bold text-green-300">
                    <span>Total:</span>
                    <span>{formatCurrency(periodo.total)}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Total y acciones */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="text-sm text-blue-200">Total a Pagar</div>
            <div className="text-2xl font-bold text-green-300">
              {formatCurrency(totalSeleccionado)}
            </div>
            {periodosSeleccionados.length > 0 && (
              <div className="text-xs text-blue-200 mt-1">
                ({periodosSeleccionados.length} de {datos.detalles_periodos?.length || 0} periodos seleccionados)
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={onAgregar}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              Agregar a Trámites
            </Button>

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="text-blue-300 border-blue-500/30 hover:bg-blue-900/20"
                onClick={() => setPeriodosSeleccionados([])}
              >
                <Download className="w-4 h-4 mr-1" />
                PDF
              </Button>
              <Button
                variant="outline"
                className="text-blue-300 border-blue-500/30 hover:bg-blue-900/20"
              >
                <Printer className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Advertencia si hay muchos periodos */}
      {datos.detalles_periodos?.length > 12 && (
        <div className="p-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg text-yellow-200 text-sm">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p>
              Tienes muchos periodos pendientes ({datos.detalles_periodos.length}).
              Considera seleccionar solo los más recientes para un pago más manejable,
              o contacta a Recaudación Inmobiliaria para una negociación de deuda.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}