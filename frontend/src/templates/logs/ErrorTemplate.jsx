/* src/templates/logs/ErrorTemplate.jsx */
import { Button } from '@/components/ui/button';
import { AlertCircle, ArrowLeft, Home } from 'lucide-react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';

export default function ErrorTemplate({
  titulo = 'Error',
  mensaje = 'Ha ocurrido un error',
  detalles = null,
  codigo_error = 'ERR_UNKNOWN',
  mostrarBotonInicio = true,
  mostrarBotonAtras = true,
  color = 'red'
}) {
  const getColorClasses = () => {
    switch(color) {
      case 'blue':
        return {
          bgIcon: 'bg-blue-500/20',
          icon: 'text-blue-300',
          border: 'border-blue-800/50',
          textTitle: 'text-blue-200',
          textMessage: 'text-blue-100',
          bgCard: 'bg-blue-900/30'
        };
      case 'amber':
        return {
          bgIcon: 'bg-amber-500/20',
          icon: 'text-amber-300',
          border: 'border-amber-800/50',
          textTitle: 'text-amber-200',
          textMessage: 'text-amber-100',
          bgCard: 'bg-amber-900/30'
        };
      case 'green':
        return {
          bgIcon: 'bg-green-500/20',
          icon: 'text-green-300',
          border: 'border-green-800/50',
          textTitle: 'text-green-200',
          textMessage: 'text-green-100',
          bgCard: 'bg-green-900/30'
        };
      default: // red
        return {
          bgIcon: 'bg-red-500/20',
          icon: 'text-red-300',
          border: 'border-red-800/50',
          textTitle: 'text-red-200',
          textMessage: 'text-red-100',
          bgCard: 'bg-red-900/30'
        };
    }
  };

  const classes = getColorClasses();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex flex-col items-center justify-center p-4">
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: `url("image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.1'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}></div>

      <Card className={`w-full max-w-md ${classes.bgCard} backdrop-blur-xl border ${classes.border} shadow-2xl`}>
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-4">
            <div className={`w-16 h-16 rounded-2xl ${classes.bgIcon} flex items-center justify-center`}>
              <AlertCircle className={`w-8 h-8 ${classes.icon}`} />
            </div>
          </div>
          <h1 className={`text-3xl font-bold ${classes.textTitle}`}>{titulo}</h1>
          <p className={`mt-2 ${classes.textMessage}`}>
            {mensaje}
          </p>
        </CardHeader>

        <CardContent className="p-6 text-center">
          <div className="space-y-4">
            {detalles && (
              <div className={`bg-black/30 border ${classes.border} rounded-lg p-3 text-left text-sm ${classes.textMessage}`}>
                <p className="font-medium mb-2">Detalles del error:</p>
                <p className="whitespace-pre-wrap break-words">{detalles}</p>
              </div>
            )}

            {codigo_error && (
              <div className={`text-xs ${classes.textMessage} font-mono`}>
                Código de error: {codigo_error}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-center gap-3 pt-2">
              {mostrarBotonAtras && (
                <Button
                  onClick={() => window.history.back()}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium"
                >
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Volver atrás
                </Button>
              )}
              {mostrarBotonInicio && (
                <Button
                  onClick={() => window.location.href = '/'}
                  variant="outline"
                  className={`text-blue-300 border-blue-500/30 hover:bg-blue-900/20`}
                >
                  <Home className="w-4 h-4 mr-1" />
                  Inicio
                </Button>
              )}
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

// Componentes de iconos reutilizables
function ArrowLeft() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
    </svg>
  );
}

function Home() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  );
}