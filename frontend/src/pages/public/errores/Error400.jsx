/* src/pages/public/errores/Error400.jsx */
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, AlertCircle, RefreshCw } from 'lucide-react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';

export default function Error400() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex flex-col items-center justify-center p-4">
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: `url("image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.1'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}></div>

      <Card className="w-full max-w-md bg-black/40 backdrop-blur-xl border border-white/10 shadow-2xl">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-2xl bg-red-500/20 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-red-300" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white">Error 400</h1>
          <p className="text-red-200 mt-2">
            Solicitud incorrecta
          </p>
        </CardHeader>

        <CardContent className="p-6 text-center">
          <div className="space-y-4">
            <p className="text-blue-100 text-lg">
              Tu solicitud no pudo ser procesada debido a datos inválidos o incompletos.
            </p>

            <div className="bg-red-900/30 border border-red-800/50 rounded-lg p-4 text-left">
              <h3 className="font-medium text-red-200 mb-2 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-300 flex-shrink-0" />
                Posibles causas:
              </h3>
              <ul className="list-disc list-inside text-red-100 space-y-1 text-sm">
                <li>Parámetros de URL incorrectos o faltantes</li>
                <li>Datos de formulario inválidos</li>
                <li>Formato de archivo no soportado</li>
                <li>Límite de tamaño de archivo excedido</li>
              </ul>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              <Button
                onClick={() => navigate(-1)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Volver atrás
              </Button>
              <Button
                onClick={() => window.location.reload()}
                variant="outline"
                className="text-blue-300 border-blue-500/30 hover:bg-blue-900/20"
              >
                <RefreshCw className="w-4 h-4 mr-1" />
                Reintentar
              </Button>
            </div>

            <div className="pt-3 border-t border-white/10">
              <p className="text-blue-300 text-sm">
                Si el error persiste, por favor contacta al soporte técnico con los detalles de lo que intentabas hacer.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <footer className="mt-8 text-center text-blue-200/80 text-sm">
        <p>© {new Date().getFullYear()} Portal Ciudadano - Gobierno Municipal</p>
      </footer>
    </div>
  );
}