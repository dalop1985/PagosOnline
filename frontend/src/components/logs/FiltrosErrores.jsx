/* src/components/logs/FiltrosErrores.jsx */
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Filter, X, Search, Calendar, Clock, AlertCircle,
  CheckCircle, CheckSquare, UnfoldHorizontal, Download
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';

export default function FiltrosErrores({
  filtros,
  onFiltroChange,
  onBuscar,
  onLimpiar,
  onExportar
}) {
  const [fechaInicio, setFechaInicio] = useState(filtros.fecha_inicio || '');
  const [fechaFin, setFechaFin] = useState(filtros.fecha_fin || '');
  const [mostrarFiltrosAvanzados, setMostrarFiltrosAvanzados] = useState(false);

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      onBuscar();
    }
  };

  return (
    <div className="bg-black/30 backdrop-blur-sm rounded-xl border border-white/10 overflow-hidden">
      <div className="p-4 border-b border-white/10 bg-gradient-to-r from-blue-900/30 to-black/30">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <Filter className="w-4 h-4 text-blue-300" />
            </div>
            <h2 className="text-lg font-bold text-white">Filtros de Búsqueda</h2>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={onLimpiar}
              className="text-red-300 border-red-500/30 hover:bg-red-500/10"
            >
              <X className="w-3 h-3 mr-1" />
              Limpiar
            </Button>
            <Button
              onClick={onExportar}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <Download className="w-3 h-3 mr-1" />
              Exportar
            </Button>
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label htmlFor="busqueda" className="block text-xs font-medium text-blue-200 mb-1">
              <div className="flex items-center gap-1">
                <Search className="w-3 h-3" />
                Búsqueda rápida
              </div>
            </label>
            <Input
              id="busqueda"
              value={filtros.busqueda || ''}
              onChange={(e) => onFiltroChange('busqueda', e.target.value)}
              onKeyPress={handleSearch}
              placeholder="Mensaje, módulo, usuario..."
              className="bg-white/5 border-white/20 text-white placeholder-blue-300/60"
            />
          </div>

          <div>
            <label htmlFor="nivel" className="block text-xs font-medium text-blue-200 mb-1">
              <div className="flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                Nivel de severidad
              </div>
            </label>
            <select
              id="nivel"
              value={filtros.nivel || ''}
              onChange={(e) => onFiltroChange('nivel', e.target.value)}
              className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos los niveles</option>
              <option value="CRITICAL">Crítico</option>
              <option value="ERROR">Error</option>
              <option value="WARNING">Advertencia</option>
              <option value="INFO">Información</option>
              <option value="DEBUG">Depuración</option>
            </select>
          </div>

          <div>
            <label htmlFor="modulo" className="block text-xs font-medium text-blue-200 mb-1">
              <div className="flex items-center gap-1">
                <UnfoldHorizontal className="w-3 h-3" />
                Módulo del sistema
              </div>
            </label>
            <Input
              id="modulo"
              value={filtros.modulo || ''}
              onChange={(e) => onFiltroChange('modulo', e.target.value)}
              placeholder="Ej: payments, auth, database"
              className="bg-white/5 border-white/20 text-white placeholder-blue-300/60"
            />
          </div>

          <div>
            <label htmlFor="estado" className="block text-xs font-medium text-blue-200 mb-1">
              <div className="flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                Estado
              </div>
            </label>
            <select
              id="estado"
              value={filtros.estado || ''}
              onChange={(e) => onFiltroChange('estado', e.target.value)}
              className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos los estados</option>
              <option value="visto">Vistos</option>
              <option value="no_visto">No vistos</option>
              <option value="resuelto">Resueltos</option>
              <option value="no_resuelto">No resueltos</option>
            </select>
          </div>
        </div>

        <div className="border-t border-white/10 pt-4">
          <button
            onClick={() => setMostrarFiltrosAvanzados(!mostrarFiltrosAvanzados)}
            className="w-full flex items-center justify-center gap-2 py-3 bg-white/5 hover:bg-white/10 rounded-lg text-blue-300 hover:text-white transition-colors"
          >
            {mostrarFiltrosAvanzados ? (
              <>
                <X className="w-4 h-4" />
                <span>Ocultar filtros avanzados</span>
              </>
            ) : (
              <>
                <UnfoldHorizontal className="w-4 h-4" />
                <span>Mostrar filtros avanzados</span>
              </>
            )}
          </button>

          {mostrarFiltrosAvanzados && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
              <div>
                <label htmlFor="fecha-inicio" className="block text-xs font-medium text-blue-200 mb-1">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Fecha de inicio
                  </div>
                </label>
                <Input
                  id="fecha-inicio"
                  type="date"
                  value={fechaInicio}
                  onChange={(e) => {
                    setFechaInicio(e.target.value);
                    onFiltroChange('fecha_inicio', e.target.value);
                  }}
                  max={format(new Date(), 'yyyy-MM-dd')}
                  className="bg-white/5 border-white/20 text-white"
                />
              </div>

              <div>
                <label htmlFor="fecha-fin" className="block text-xs font-medium text-blue-200 mb-1">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Fecha de fin
                  </div>
                </label>
                <Input
                  id="fecha-fin"
                  type="date"
                  value={fechaFin}
                  onChange={(e) => {
                    setFechaFin(e.target.value);
                    onFiltroChange('fecha_fin', e.target.value);
                  }}
                  max={format(new Date(), 'yyyy-MM-dd')}
                  min={fechaInicio || undefined}
                  className="bg-white/5 border-white/20 text-white"
                />
              </div>

              <div>
                <label htmlFor="usuario" className="block text-xs font-medium text-blue-200 mb-1">
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    Usuario
                  </div>
                </label>
                <Input
                  id="usuario"
                  value={filtros.usuario || ''}
                  onChange={(e) => onFiltroChange('usuario', e.target.value)}
                  placeholder="Email del usuario"
                  className="bg-white/5 border-white/20 text-white placeholder-blue-300/60"
                />
              </div>

              <div className="md:col-span-2 lg:col-span-3 flex justify-end">
                <Button
                  onClick={onBuscar}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium transition-all"
                >
                  <Search className="w-4 h-4 mr-2" />
                  Aplicar filtros
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}