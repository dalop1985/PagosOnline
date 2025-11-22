/* src/pages/public/errores/Error404.jsx */
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, FileText, Home } from 'lucide-react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';

export default function Error404() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex flex-col items-center justify-center p-4">
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: `url("image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.1'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}></div>

      <Card className="w-full max-w-md bg-black/40 backdrop-blur-xl border border-white/10 shadow-2xl">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-2xl bg-purple-500/20 flex items-center justify-center">
              <FileText className="w-8 h-8 text-purple-300" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white">Error 404</h1>
          <p className="text-purple-200 mt-2">
            Página no encontrada
          </p>
        </CardHeader>

        <CardContent className="p-6 text-center">
          <div className="space-y-4">
            <p className="text-blue-100 text-lg">
              Lo sentimos, la página que buscas no existe o ha sido movida.
            </p>

            <div className="bg-purple-900/30 border border-purple-800/50 rounded-lg p-4 text-left">
              <h3 className="font-medium text-purple-200 mb-2 flex items-center gap-2">
                <Home className="w-4 h-4 text-purple-300 flex-shrink-0" />
                Posibles soluciones:
              </h3>
              <ul className="list-disc list-inside text-purple-100 space-y-1 text-sm">
                <li>Verifica que la URL esté escrita correctamente</li>
                <li>Regresa a la página anterior y navega nuevamente</li>
                <li>Usa el menú de navegación para encontrar lo que buscas</li>
                <li>Contacta al soporte si el problema persiste</li>
              </ul>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              <Button
                onClick={() => navigate('/')}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium"
              >
                <Home className="w-4 h-4 mr-1" />
                Ir al inicio
              </Button>
              <Button
                onClick={() => navigate(-1)}
                variant="outline"
                className="text-blue-300 border-blue-500/30 hover:bg-blue-900/20"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Volver atrás
              </Button>
            </div>

            <div className="pt-3 border-t border-white/10">
              <p className="text-blue-300 text-sm">
                Si llegaste aquí desde un enlace, por favor reporta el problema al administrador del sitio.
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