/* src/pages/public/errores/ErrorConexionDB.jsx */
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Database, RefreshCw, AlertCircle } from 'lucide-react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';

export default function ErrorConexionDB() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex flex-col items-center justify-center p-4">
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: `url("image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.1'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}></div>

      <Card className="w-full max-w-md bg-black/40 backdrop-blur-xl border border-white/10 shadow-2xl">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-2xl bg-red-500/20 flex items-center justify-center">
              <Database className="w-8 h-8 text-red-300" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white">Error de Conexión</h1>
          <p className="text-red-200 mt-2">
            No se pudo conectar a la base de datos
          </p>
        </CardHeader>

        <CardContent className="p-6 text-center">
          <div className="space-y-4">
            <p className="text-blue-100 text-lg">
              Estamos experimentando problemas técnicos temporales con nuestra base de datos.
            </p>
            <p className="text-blue-200/80">
              Por favor intenta nuevamente en unos minutos.
            </p>

            <div className="bg-red-900/30 border border-red-800/50 rounded-lg p-4 text-left">
              <h3 className="font-medium text-red-200 mb-2 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-300 flex-shrink-0" />
                Información adicional:
              </h3>
              <ul className="list-disc list-inside text-red-100 space-y-1 text-sm">
                <li>El servicio puede estar en mantenimiento programado</li>
                <li>Puede haber un problema temporal con la conexión</li>
                <li>Nuestro equipo está monitoreando y resolviendo el problema</li>
              </ul>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              <Button
                onClick={() => window.location.reload()}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium"
              >
                <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
                Reintentar
              </Button>
              <Button
                onClick={() => navigate('/')}
                variant="outline"
                className="text-blue-300 border-blue-500/30 hover:bg-blue-900/20"
              >
                <Home className="w-4 h-4 mr-1" />
                Página principal
              </Button>
            </div>

            <div className="pt-3 border-t border-white/10">
              <p className="text-blue-300 text-sm">
                <span className="font-medium text-red-300">Código de error:</span> DB_CONN_ERROR
              </p>
              <p className="text-blue-300 text-sm mt-1">
                Si el problema persiste después de 15 minutos, por favor contacta al soporte técnico.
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

// Componente Home reutilizable
 d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  );
}