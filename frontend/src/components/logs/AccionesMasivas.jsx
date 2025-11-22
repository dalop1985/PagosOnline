/* src/components/logs/AccionesMasivas.jsx */
import React from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import {
  CheckSquare, Square, Trash2, Eye, Archive,
  Filter, Download, Clock, AlertCircle, User
} from 'lucide-react';

export default function AccionesMasivas({
  seleccionados,
  onSeleccionarTodos,
  onAcciones,
  totalErrores,
  erroresNoVistos,
  erroresNoResueltos
}) {
  const [mostrarDropdown, setMostrarDropdown] = React.useState(false);

  const handleAction = (accion) => {
    if (seleccionados.length === 0) {
      alert('Por favor selecciona al menos un error para realizar esta acción');
      return;
    }
    onAcciones(accion);
    setMostrarDropdown(false);
  };

  return (
    <div className="bg-black/30 backdrop-blur-sm rounded-xl border border-white/10 p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Checkbox
              id="seleccionar-todos"
              checked={seleccionados.length > 0 && seleccionados.length === totalErrores}
              onCheckedChange={onSeleccionarTodos}
              className="border-white/30"
            />
            <label htmlFor="seleccionar-todos" className="text-sm text-blue-200">
              Seleccionar todos ({seleccionados.length}/{totalErrores})
            </label>
          </div>

          <div className="flex gap-2">
            {erroresNoVistos > 0 && (
              <Badge variant="warning" className="flex items-center gap-1">
                <Eye className="w-3 h-3" />
                {erroresNoVistos} no vistos
              </Badge>
            )}
            {erroresNoResueltos > 0 && (
              <Badge variant="destructive" className="flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {erroresNoResueltos} no resueltos
              </Badge>
            )}
          </div>
        </div>

        <div className="relative">
          <Button
            onClick={() => setMostrarDropdown(!mostrarDropdown)}
            disabled={seleccionados.length === 0}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
          >
            <CheckSquare className="w-4 h-4" />
            Acciones masivas ({seleccionados.length})
            <ChevronDown className="w-3 h-3 ml-1" />
          </Button>

          {mostrarDropdown && (
            <div className="absolute right-0 mt-1 w-48 bg-black/80 backdrop-blur-sm rounded-lg border border-white/10 shadow-xl z-50 overflow-hidden">
              <div className="py-1">
                <button
                  onClick={() => handleAction('marcar_vistos')}
                  className="flex items-center gap-2 w-full px-4 py-2 text-left text-sm text-blue-200 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <Eye className="w-4 h-4 text-blue-400" />
                  Marcar como vistos
                </button>
                <button
                  onClick={() => handleAction('marcar_resueltos')}
                  className="flex items-center gap-2 w-full px-4 py-2 text-left text-sm text-green-200 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <Archive className="w-4 h-4 text-green-400" />
                  Marcar como resueltos
                </button>
                <button
                  onClick={() => handleAction('eliminar')}
                  className="flex items-center gap-2 w-full px-4 py-2 text-left text-sm text-red-200 hover:bg-red-500/10 hover:text-red-100 transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                  Eliminar seleccionados
                </button>
                <div className="border-t border-white/10 my-1"></div>
                <button
                  onClick={() => handleAction('exportar')}
                  className="flex items-center gap-2 w-full px-4 py-2 text-left text-sm text-amber-200 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <Download className="w-4 h-4 text-amber-400" />
                  Exportar a CSV
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-blue-900/20 border border-blue-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-blue-400" />
            <h4 className="text-xs font-medium text-blue-300">Última actualización</h4>
          </div>
          <p className="text-sm font-medium text-white">
            {new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
        <div className="bg-amber-900/20 border border-amber-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <AlertCircle className="w-4 h-4 text-amber-400" />
            <h4 className="text-xs font-medium text-amber-300">Errores críticos</h4>
          </div>
          <p className="text-sm font-medium text-amber-300">
            {erroresNoResueltos}
          </p>
        </div>
        <div className="bg-green-900/20 border border-green-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <User className="w-4 h-4 text-green-400" />
            <h4 className="text-xs font-medium text-green-300">Administradores activos</h4>
          </div>
          <p className="text-sm font-medium text-green-300">
            3
          </p>
        </div>
      </div>
    </div>
  );
}