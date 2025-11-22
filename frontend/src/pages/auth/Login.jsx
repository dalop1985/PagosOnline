// src/pages/auth/Login.jsx (COMPLETO - Corregido)

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/utils/api';
import { auth } from '@/utils/auth';
import { User, Lock, AlertCircle, RefreshCw } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isOnline, setIsOnline] = useState(api.isOnline());
  const [lastLoginAttempt, setLastLoginAttempt] = useState(0);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [showRetryButton, setShowRetryButton] = useState(false);
  const navigate = useNavigate();
  const formRef = useRef(null);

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
      if (auth.isAdmin()) {
        navigate('/admin/dashboard');
      } else if (auth.isContribuyente()) {
        navigate('/contribuyente/dashboard');
      } else {
        navigate('/login');
      }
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
    setError('');

    try {
      const response = await api.post('/auth/login/', {
        email: email.trim().toLowerCase(),
        password: password
      }, {
        ignoreNetworkErrors: true
      });

      // Validar estructura de respuesta
      if (response && response.user) {
        // Login exitoso
        auth.login({
          ...response.user,
          token: response.token || 'session-auth'
        });

        // Resetear contadores de intentos fallidos
        setLoginAttempts(0);
        setLastLoginAttempt(0);

        // Redirigir según rol
        if (response.user.role === 'admin') {
          navigate('/admin/dashboard', { replace: true });
        } else if (response.user.role === 'contribuyente') {
          navigate('/contribuyente/dashboard', { replace: true });
        } else {
          setError('Rol de usuario no válido');
          return;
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
      } else if (err.message?.includes('Network Error')) {
        setError('Error de red. Verifica tu conexión a internet.');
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
              <span className="text-white font-bold text-xl">TQ</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-white">Portal Ciudadano Tulum</h1>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 flex items-center justify-center relative z-10 px-4">
        <div className="w-full max-w-md">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 p-8">
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-white">Iniciar sesión</h1>
              <p className="text-blue-100 mt-2">Ingresa tus credenciales para acceder al portal</p>
            </div>

            {!isOnline && (
              <div className="mb-4 p-3 bg-yellow-500/20 border border-yellow-500/30 text-yellow-200 rounded-lg text-center text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>Sin conexión a internet. Verifica tu conexión para continuar.</span>
              </div>
            )}

            {error && (
              <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 text-red-200 rounded-lg text-center text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}

            <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-blue-100 mb-2">
                  Correo electrónico
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-blue-300" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="tu@correo.tulum.gob.mx"
                    required
                    autoComplete="email"
                    disabled={loading}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-blue-100 mb-2">
                  Contraseña
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-blue-300" />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-12 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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

              <button
                type="submit"
                disabled={loading || !isOnline || showRetryButton}
                className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl transition duration-200 transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 ${
                  loading || !isOnline || showRetryButton ? 'opacity-75 cursor-not-allowed' : ''
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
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
              </button>
            </form>

            <div className="mt-5 text-center space-y-3">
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
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-6 text-center text-blue-200/80 text-sm">
        <p>© {new Date().getFullYear()} Gobierno Municipal de Tulum. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}