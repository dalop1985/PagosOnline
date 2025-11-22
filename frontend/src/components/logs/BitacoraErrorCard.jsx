/* src/components/logs/BitacoraErrorCard.jsx */
import React from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  AlertTriangle, CircleCheck, CircleX, Clock,
  Database, Wifi, Server, Code, User, ExternalLink
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function BitacoraErrorCard({
  error,
  seleccionado,
  onToggleSeleccion,
  onClickVer
}) {
  // Determinar icono y color según el nivel de error
  const getIconForLevel = (nivel) => {
    switch(nivel) {
      case 'CRITICAL':
        return <AlertTriangle className="w-5 h-5 text-red-400" />;
      case 'ERROR':
        return <CircleX className="w-5 h-5 text-red-300" />;
      case 'WARNING':
        return <AlertTriangle className="w-5 h-5 text-amber-400" />;
      case 'INFO':
        return <CircleCheck className="w-5 h-5 text-green-400" />;
      default:
        return <Code className="w-5 h-5 text-blue-400" />;
    }
  };

  // Determinar color del badge según nivel
  const getBadgeVariant = (nivel) => {
    switch(nivel) {
      case 'CRITICAL':
        return 'destructive';
      case 'ERROR':
        return 'destructive';
      case 'WARNING':
        return 'warning';
      case 'INFO':
        return 'success';
      default:
        return 'info';
    }
  };

  // Determinar tipo de módulo para icono
  const getModuleIcon = (modulo) => {
    if (!modulo) return <Code className="w-4 h-4 text-blue-300" />;

    if (modulo.includes('database') || modulo.includes('db')) {
      return <Database className="w-4 h-4 text-purple-300" />;
    } else if (modulo.includes('network') || modulo.includes('connection')) {
      return <Wifi className="w-4 h-4 text-cyan-300" />;
    } else if (modulo.includes('server')) {
      return <Server className="w-4 h-4 text-amber-300" />;
    } else if (modulo.includes('auth') || modulo.includes('user')) {
      return <User className="w-4 h-4 text-green-300" />;
    } else {
      return <Code className="w-4 h-4 text-blue-300" />;
    }
  };

  return (
    <Card className={`bg-white/5 backdrop-blur-sm border ${
      error.visto_admin ? 'border-white/10' : 'border-amber-500/30 bg-amber-900/10'
    } hover:border-blue-500/30 transition-all`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5">
              <Checkbox
                id={`error-${error.id}`}
                checked={seleccionado}
                onCheckedChange={() => onToggleSeleccion(error.id)}
                className="border-white/30"
              />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                {getIconForLevel(error.nivel)}
                <h3 className="font-semibold text-white line-clamp-1">
                  {error.mensaje}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-blue-200">
                <div className="flex items-center gap-1">
                  {getModuleIcon(error.modulo)}
                  <span className="font-medium">{error.modulo.split('.')[0]}</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>
                    {format(new Date(error.timestamp), "dd MMM yyyy HH:mm", { locale: es })}
                  </span>
                </div>
                <span>•</span>
                <Badge variant={getBadgeVariant(error.nivel)} className="text-xs px-2 py-0.5">
                  {error.nivel}
                </Badge>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!error.visto_admin && (
              <Badge variant="warning" className="text-xs px-2 py-0.5 flex items-center gap-1">
                <Eye className="w-3 h-3" />
                No visto
              </Badge>
            )}
            {!error.resuelto && (
              <Badge variant="destructive" className="text-xs px-2 py-0.5 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                No resuelto
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-3">
          <p className="text-sm text-blue-100 line-clamp-2">
            {error.detalle || 'Sin detalles adicionales'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <div className="bg-black/20 p-2 rounded-lg">
              <div className="flex items-center gap-1 text-xs text-blue-300 mb-1">
                <ExternalLink className="w-3 h-3" />
                URL
              </div>
              <p className="text-xs text-blue-100 truncate">
                {error.url || 'No disponible'}
              </p>
            </div>
            <div className="bg-black/20 p-2 rounded-lg">
              <div className="flex items-center gap-1 text-xs text-blue-300 mb-1">
                <Code className="w-3 h-3" />
                Código
              </div>
              <p className="text-xs font-mono text-blue-100">
                {error.codigo_error}
              </p>
            </div>
            <div className="bg-black/20 p-2 rounded-lg">
              <div className="flex items-center gap-1 text-xs text-blue-300 mb-1">
                <User className="w-3 h-3" />
                Usuario
              </div>
              <p className="text-xs text-blue-100 truncate">
                {error.usuario?.email || 'Anónimo'}
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => onClickVer(error)}
              className="text-xs text-blue-300 hover:text-blue-100 hover:underline transition-colors"
            >
              Ver detalles completos
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}