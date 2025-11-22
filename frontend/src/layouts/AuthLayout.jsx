/* src/layouts/AuthLayout.jsx */
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { api } from '@/utils/api';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function AuthLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    // Verificar si hay usuario autenticado
    const currentUser = auth.getCurrentUser();
    if (currentUser) {
      if (auth.isAdmin()) {
        navigate('/admin/dashboard');
      } else {
        navigate('/contribuyente/dashboard');
      }
    }

    // Cargar tema del localStorage o preferencia del sistema
    const savedTheme = localStorage.getItem('theme') ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    setTheme(savedTheme);
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');
  }, [navigate]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  // Estilos para el gradiente de fondo
  const backgroundGradient = `
    linear-gradient(
      145deg,
      ${theme === 'light' ? 'rgb(240, 249, 255)' : 'rgb(15, 23, 42)'},
      ${theme === 'light' ? 'rgb(219, 234, 254)' : 'rgb(30, 41, 59)'}
    )
  `;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: backgroundGradient }}>
      {/* Fondo con textura sutil */}
      <div
        className="absolute inset-0 opacity-5 dark:opacity-10"
        style={{
          backgroundImage: `url("image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='
            ${theme === 'light' ? '%23e0e7ff' : '%234f46e5'}
          ' fillOpacity='
            ${theme === 'light' ? '0.1' : '0.05'}
          '%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      ></div>

      <header className="relative z-10 p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl",
              theme === 'light' ? 'bg-blue-600 text-white' : 'bg-blue-900/50 text-blue-200'
            )}>
              SP
            </div>
            <h1 className={cn(
              "text-xl md:text-2xl font-bold",
              theme === 'light' ? 'text-gray-900' : 'text-white'
            )}>
              Portal Ciudadano {import.meta.env.VITE_MUNICIPIO}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className={cn(
                "rounded-full",
                theme === 'light'
                  ? 'hover:bg-gray-100 text-gray-700'
                  : 'hover:bg-gray-800 text-gray-300'
              )}
            >
              {theme === 'light' ? (
                <Moon className="h-5 w-5" />
              ) : (
                <Sun className="h-5 w-5" />
              )}
            </Button>

            {!location.pathname.includes('/registro') && (
              <Button
                variant="outline"
                className={cn(
                  "border rounded-full",
                  theme === 'light'
                    ? 'bg-white text-gray-800 hover:bg-gray-50'
                    : 'bg-gray-800 text-white hover:bg-gray-700 border-gray-700'
                )}
                onClick={() => navigate('/registro')}
              >
                Registrarse
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {children}
        </div>
      </main>

      <footer className={cn(
        "py-4 text-center text-sm",
        theme === 'light' ? 'text-gray-500' : 'text-gray-400'
      )}>
        <p>
          © {new Date().getFullYear()} Gobierno Municipal de {import.meta.env.VITE_MUNICIPIO}.{' '}
          Todos los derechos reservados.
        </p>
      </footer>
    </div>
  );
}