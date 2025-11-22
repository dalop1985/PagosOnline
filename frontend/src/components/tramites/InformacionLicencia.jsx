/* src/components/tramites/InformacionLicencia.jsx */
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Download, Printer, AlertCircle, Calendar, Building2, Tag, FileText } from 'lucide-react';

export default function InformacionLicencia({ datos, onAgregar }) {
  const [mostrarAdvertencia, setMostrarAdvertencia] = React.useState(false);

  React.useEffect(() => {
    // Verificar si la licencia está vencida
    const fechaVencimiento = new Date(datos.fecha_vencimiento);
    const hoy = new Date();
    setMostrarAdvertencia(fechaVencimiento < hoy && datos.estatus !== 'cancelada');
  }, [datos]);

  return (
    <div className="space-y-6">
      {/* Información del establecimiento */}
      <div className="bg-blue-900/20 border border-blue-800 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-blue-300" />
          </div>
          <div>
            <h3 className="font-bold text-white">{datos.nombre_razon_social}</h3>
            <p className="text-blue-200 text-sm">{datos.direccion_establecimiento}</p>
            <div className="flex items-center gap-2 mt-1 text-xs text-blue-300">
              <Tag className="w-3 h-3" />
              <span>Licencia: {datos.numero_licencia}</span>
            </div>
            <div className="flex items-center gap-2 mt-1 text-xs text-blue-300">
              <FileText className="w-3 h-3" />
              <span>Giro: {datos.giro_comercial}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Estado de la licencia */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm text-blue-200">Estado:</span>
              <Badge
                variant={datos.estatus === 'activa' ? 'success' :
                         datos.estatus === 'vencida' ? 'warning' :
                         datos.estatus === 'suspendida' ? 'destructive' : 'secondary'}
                className="text-xs"
              >
                {datos.estatus === 'activa' && 'Activa'}
                {datos.estatus === 'vencida' && 'Vencida'}
                {datos.estatus === 'suspendida' && 'Suspendida'}
                {datos.estatus === 'cancelada' && 'Cancelada'}
              </Badge>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-blue-300" />
              <span className="text-blue-200">
                Vigencia: {formatDate(datos.fecha_expedicion)} - {formatDate(datos.fecha_vencimiento)}
              </span>
            </div>

            {mostrarAdvertencia && (
              <div className="mt-2 p-2 bg-yellow-900/20 border border-yellow-500/30 rounded-lg text-yellow-200 text-xs">
                <div className="flex items-start gap-1">
                  <AlertCircle className="w-3 h-3 mt-0.5" />
                  <p>Esta licencia está vencida. Debes renovarla para continuar operando.</p>
                </div>
              </div>
            )}
          </div>

          <div className="text-right">
            <div className="text-2xl font-bold text-green-300">
              {formatCurrency(datos.monto_licencia)}
            </div>
            <div className="text-xs text-blue-200 mt-1">
              Monto de renovación
            </div>
          </div>
        </div>
      </div>

      {/* Actividad y observaciones */}
      <div className="space-y-3">
        <div>
          <h4 className="text-sm font-medium text-blue-200 mb-1 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-300" />
            Actividad Principal
          </h4>
          <p className="text-white text-sm">{datos.actividad_principal}</p>
        </div>

        {datos.observaciones && (
          <div>
            <h4 className="text-sm font-medium text-blue-200 mb-1 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-blue-300" />
              Observaciones
            </h4>
            <div className="text-sm text-blue-100 bg-black/20 p-3 rounded-lg">
              {datos.observaciones}
            </div>
          </div>
        )}
      </div>

      {/* Total y acciones */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="text-sm text-blue-200">Total a Pagar</div>
            <div className="text-2xl font-bold text-green-300">
              {formatCurrency(datos.monto_licencia)}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={onAgregar}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              disabled={datos.estatus === 'cancelada'}
            >
              {datos.estatus === 'cancelada' ? 'Licencia Cancelada' : 'Agregar a Trámites'}
            </Button>

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="text-blue-300 border-blue-500/30 hover:bg-blue-900/20"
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

      {/* Advertencia si está cancelada */}
      {datos.estatus === 'cancelada' && (
        <div className="p-3 bg-red-900/20 border border-red-500/30 rounded-lg text-red-200 text-sm">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p>
              Esta licencia ha sido cancelada y no puede ser renovada.
              Debes iniciar un nuevo trámite de licencia de funcionamiento
              para este establecimiento.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}