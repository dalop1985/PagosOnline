/* src/pages/auth/LoginRESP.jsx */
import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { api } from '@/utils/api';
import { User, Lock, AlertCircle, RefreshCw, CheckCircle, Loader } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';

export default function LoginRESP() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isOnline, setIsOnline] = useState(api.isOnline());
  const [lastLoginAttempt, setLastLoginAttempt] = useState(0);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [showRetryButton, setShowRetryButton] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const formRef = useRef(null);

  // Extraer mensaje de éxito de los parámetros de URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const success = params.get('success');
    const message = params.get('message');

    if (success && message) {
      setSuccessMessage(decodeURIComponent(message));

      // Limpiar los parámetros de URL
      navigate('/login', { replace: true });
    }
  }, [location, navigate]);

  // Manejar cambio de conexión
  useEffect(() => {
    const unsubscribe = api.onConnectionChange((status) => {
      setIsOnline(status);
      if (status && showRetryButton) {
        setShowRetryButton(false);
      }
    });

    return () => unsubscribe();
  }, [showRetryButton]);

  // Verificar si hay usuario autenticado
  useEffect(() => {
    if (auth.isAuthenticated()) {
      navigate(auth.isAdmin() ? '/admin/dashboard' : '/contribuyente/dashboard');
    }
  }, [navigate]);

  // Manejar bloqueo temporal por intentos fallidos
  useEffect(() => {
    if (loginAttempts >= 3) {
      const timeSinceLastAttempt = Date.now() - lastLoginAttempt;
      if (timeSinceLastAttempt < 30000) { // 30 segundos de bloqueo
        setError(`Demasiados intentos fallidos. Intenta nuevamente en ${Math.ceil((30000 - timeSinceLastAttempt) / 1000)} segundos.`);
        setShowRetryButton(true);
        return;
      }
    }
    setShowRetryButton(false);
  }, [loginAttempts, lastLoginAttempt]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validaciones básicas
    if (!email.trim() || !password.trim()) {
      setError('Por favor completa todos los campos');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Por favor ingresa un correo electrónico válido');
      return;
    }

    // Verificar conexión antes de intentar login
    if (!isOnline) {
      setError('No hay conexión a internet. Verifica tu conexión y vuelve a intentarlo.');
      setShowRetryButton(true);
      return;
    }

    // Verificar bloqueo por intentos fallidos
    if (loginAttempts >= 3) {
      const timeSinceLastAttempt = Date.now() - lastLoginAttempt;
      if (timeSinceLastAttempt < 30000) {
        setError(`Demasiados intentos fallidos. Intenta nuevamente en ${Math.ceil((30000 - timeSinceLastAttempt) / 1000)} segundos.`);
        return;
      }
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await api.post('/auth/login/', {
        email: email.trim().toLowerCase(),
        password: password
      }, {
        ignoreNetworkErrors: true
      });

      if (response.token && response.user) {
        // Login exitoso
        auth.login({
          ...response.user,
          token: response.token
        });

        // Resetear contadores de intentos fallidos
        setLoginAttempts(0);
        setLastLoginAttempt(0);

        // Obtener mensaje de éxito personalizado
        const successMessage = location.state?.successMessage ||
                              `¡Bienvenido${response.user.full_name ? ', ' + response.user.full_name : ''}!`;

        // Redirigir según rol
        if (response.user.role === 'admin') {
          navigate('/admin/dashboard', {
            state: { successMessage },
            replace: true
          });
        } else {
          navigate('/contribuyente/dashboard', {
            state: { successMessage },
            replace: true
          });
        }
      } else {
        throw new Error('Respuesta inválida del servidor');
      }

    } catch (err) {
      console.error('Error en login:', err);

      // Manejar diferentes tipos de errores
      if (err.isAuthError || err.response?.status === 401) {
        setLoginAttempts(prev => prev + 1);
        setLastLoginAttempt(Date.now());
        setError('Credenciales inválidas. Por favor verifica tu correo y contraseña.');
      } else if (err.isDbError || err.response?.status === 503) {
        setError('Error de conexión a la base de datos. Por favor intenta más tarde.');
        setShowRetryButton(true);
      } else if (!isOnline) {
        setError('No hay conexión a internet. Verifica tu conexión y vuelve a intentarlo.');
        setShowRetryButton(true);
      } else if (err.response?.status === 429) {
        setError('Demasiados intentos. Por favor espera unos minutos antes de volver a intentarlo.');
        setShowRetryButton(true);
      } else {
        setError('Error al iniciar sesión. Por favor intenta nuevamente.');
        setShowRetryButton(true);
      }

      // Registrar el error en bitácora
      api.logError(err, {
        modulo: 'frontend.auth.login',
        email: email.trim().toLowerCase(),
        timestamp: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = async () => {
    if (formRef.current) {
      formRef.current.requestSubmit();
    }
  };

  const isValidEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex flex-col">
      {/* Fondo con textura sutil */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.1'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      ></div>

      {/* Header */}
      <header className="relative z-10 p-4 md:p-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
              <span className="text-white font-bold text-xl">SP</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-white">Portal Ciudadano San Pedro</h1>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 flex items-center justify-center relative z-10 px-4">
        <div className="w-full max-w-md">
          <Card className="bg-black/40 backdrop-blur-xl border border-white/10 shadow-xl">
            <CardHeader className="text-center pb-3">
              <div className="mb-3 flex justify-center">
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <Lock className="w-6 h-6 text-blue-300" />
                </div>
              </div>
              <h1 className="text-2xl font-bold text-white">Iniciar sesión</h1>
              <p className="text-blue-200 mt-1">
                Ingresa tus credenciales para acceder al portal
              </p>
            </CardHeader>

            <CardContent className="p-6">
              {successMessage && (
                <div className="mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg text-green-200 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    <span>{successMessage}</span>
                  </div>
                </div>
              )}

              {!isOnline && (
                <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-yellow-200 text-sm">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>Sin conexión a internet. Verifica tu conexión para continuar.</span>
                  </div>
                </div>
              )}

              {error && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-200 text-sm">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>{error}</span>
                  </div>
                </div>
              )}

              <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <Label htmlFor="email" className="block text-sm font-medium text-blue-100 mb-1">
                    Correo electrónico
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-blue-300" />
                    </div>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="tu@email.gob.mx"
                      required
                      autoComplete="email"
                      disabled={loading}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="password" className="block text-sm font-medium text-blue-100 mb-1">
                    Contraseña
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-blue-300" />
                    </div>
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-12 bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="••••••••"
                      required
                      autoComplete="current-password"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={togglePasswordVisibility}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-blue-300 hover:text-white transition"
                      aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    >
                      {showPassword ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.414-1.414A10.016 10.016 0 0019 10c0-2.76-1.417-5.26-3.707-7.293L13.879 4.121A7.978 7.978 0 0119 10c0 2.414-1.004 4.629-2.621 6.246L3.707 3.574A9.968 9.968 0 011 10c0-2.414 1.004-4.629 2.707-6.246z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 12a2 2 0 100-4 2 2 0 000 4zm-2-6a6 6 0 1112 0 6 6 0 01-12 0zm6 9.6A5.6 5.6 0 014.4 10c0-.973.248-1.906.707-2.726A5.608 5.608 0 0110 4.4a5.6 5.6 0 015.6 5.6 5.61 5.61 0 01-2.881 4.874A9.974 9.974 0 0110 19.6z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-xs text-blue-300/80">
                  Al iniciar sesión, aceptas nuestros{' '}
                  <a href="#" className="text-blue-300 hover:underline">
                    Términos de Servicio
                  </a>{' '}
                  y{' '}
                  <a href="#" className="text-blue-300 hover:underline">
                    Política de Privacidad
                  </a>
                </p>

                <Button
                  type="submit"
                  disabled={loading || !isOnline || showRetryButton}
                  className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl transition duration-200 transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 ${
                    loading || !isOnline || showRetryButton ? 'opacity-75 cursor-not-allowed' : ''
                  }`}
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <Loader className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" />
                      Iniciando sesión...
                    </span>
                  ) : showRetryButton ? (
                    <span className="flex items-center justify-center">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Reintentar
                    </span>
                  ) : (
                    'Entrar'
                  )}
                </Button>
              </form>
            </CardContent>

            <CardFooter className="p-6 pt-2">
              <div className="text-center space-y-3">
                <a
                  href="/recuperar-contrasena"
                  className="block text-sm text-blue-300 hover:text-white transition"
                  onClick={(e) => {
                    if (!isOnline) {
                      e.preventDefault();
                      setError('No hay conexión a internet. Verifica tu conexión para recuperar tu contraseña.');
                    }
                  }}
                >
                  ¿Olvidaste tu contraseña?
                </a>
                <p className="text-blue-200 text-sm">
                  ¿No tienes cuenta?{' '}
                  <a href="/registro" className="text-white font-medium hover:text-blue-300 transition">
                    Regístrate
                  </a>
                </p>
              </div>
            </CardFooter>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-6 text-center text-blue-200/80 text-sm">
        <p>© {new Date().getFullYear()} Gobierno Municipal de San Pedro. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}