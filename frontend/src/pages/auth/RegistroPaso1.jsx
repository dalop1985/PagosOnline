/* src/pages/auth/RegistroPaso1.jsx */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { api } from '@/utils/api';
import { User, Mail, Lock, AlertCircle, RefreshCw, CheckCircle, Loader, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';

export default function RegistroPaso1() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(api.isOnline());
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordCriteria, setPasswordCriteria] = useState({
    length: false,
    uppercase: false,
    number: false,
    special: false
  });

  useEffect(() => {
    const unsubscribe = api.onConnectionChange((status) => {
      setIsOnline(status);
    });

    return () => unsubscribe();
  }, []);

  // Verificar si hay usuario autenticado
  useEffect(() => {
    if (auth.isAuthenticated()) {
      if (auth.isAdmin()) {
        navigate('/admin/dashboard');
      } else {
        navigate('/contribuyente/dashboard');
      }
    }
  }, [navigate]);

  useEffect(() => {
    validatePassword(password);
  }, [password]);

  const validatePassword = (password) => {
    const criteria = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };

    setPasswordCriteria(criteria);

    const strength = Object.values(criteria).filter(Boolean).length;
    setPasswordStrength(strength);
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength === 0) return 'bg-gray-300';
    if (passwordStrength <= 2) return 'bg-red-500';
    if (passwordStrength === 3) return 'bg-amber-500';
    return 'bg-green-500';
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength === 0) return 'Débil';
    if (passwordStrength <= 2) return 'Débil';
    if (passwordStrength === 3) return 'Buena';
    return 'Fuerte';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validaciones básicas
    if (!email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError('Por favor completa todos los campos');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Por favor ingresa un correo electrónico válido');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (!passwordCriteria.length || !passwordCriteria.uppercase || !passwordCriteria.number) {
      setError('La contraseña debe tener al menos 8 caracteres, una mayúscula y un número');
      return;
    }

    // Verificar conexión
    if (!isOnline) {
      setError('No hay conexión a internet. Verifica tu conexión e intenta nuevamente.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await api.post('/auth/register/', {
        email: email.trim().toLowerCase(),
        password: password
      });

      if (response.message === 'Código enviado') {
        setSuccess(true);

        // Después de 2 segundos, redirigir a la página de verificación
        setTimeout(() => {
          navigate('/verificar', {
            state: {
              email: email.trim().toLowerCase(),
              fromRegistro: true
            },
            replace: true
          });
        }, 2000);
      } else {
        throw new Error('Respuesta inesperada del servidor');
      }

    } catch (err) {
      console.error('Error en registro:', err);

      let errorMessage = 'Error al registrar tu cuenta. Por favor intenta nuevamente.';

      if (err.response?.status === 400) {
        errorMessage = err.response.data.error || 'Error en los datos proporcionados.';
      } else if (err.response?.status === 409 || err.response?.data?.error?.includes('ya registrado')) {
        errorMessage = 'Este correo electrónico ya está registrado. ¿Quieres iniciar sesión?';
      } else if (err.isDbError || err.response?.status === 503) {
        errorMessage = 'Error de conexión a la base de datos. Por favor intenta más tarde.';
      } else if (err.message?.includes('Network Error') || !isOnline) {
        errorMessage = 'Error de conexión. Verifica tu internet e intenta nuevamente.';
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const isValidEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex flex-col">
      {/* Fondo con textura sutil */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `url("image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.1'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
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
                  <User className="w-6 h-6 text-blue-300" />
                </div>
              </div>
              <h1 className="text-2xl font-bold text-white">Crear cuenta</h1>
              <p className="text-blue-200 mt-1">
                Regístrate para acceder a todos los servicios municipales
              </p>
              <Badge variant="secondary" className="mt-2 px-3 py-1 text-xs">
                Paso 1 de 2: Información de cuenta
              </Badge>
            </CardHeader>

            <CardContent className="p-6">
              {success && (
                <div className="mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg text-green-200 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    <span>¡Código enviado! Revisa tu bandeja de entrada y spam.</span>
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
                  {error.includes('ya está registrado') && (
                    <div className="mt-2">
                      <Button
                        onClick={() => navigate('/login')}
                        variant="link"
                        className="text-blue-300 hover:text-white px-0"
                      >
                        Ir a inicio de sesión
                      </Button>
                    </div>
                  )}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <Label htmlFor="email" className="block text-sm font-medium text-blue-100 mb-1">
                    Correo electrónico
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-blue-300" />
                    </div>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="tu@email.gob.mx"
                      required
                      autoComplete="email"
                      disabled={loading || success}
                    />
                  </div>
                  <p className="mt-1 text-xs text-blue-300/80">
                    Usaremos este correo para enviarte el código de verificación y notificaciones importantes
                  </p>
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
                      className="w-full pl-10 pr-12 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="••••••••"
                      required
                      autoComplete="new-password"
                      disabled={loading || success}
                    />
                    <button
                      type="button"
                      onClick={togglePasswordVisibility}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-blue-300 hover:text-white transition"
                      aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>

                  {/* Indicador de fortaleza de contraseña */}
                  {password && (
                    <div className="mt-2 space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${getPasswordStrengthColor()} transition-all duration-300`}
                            style={{ width: `${(passwordStrength / 4) * 100}%` }}
                          ></div>
                        </div>
                        <span className={`text-xs font-medium ${
                          passwordStrength <= 2 ? 'text-red-400' :
                          passwordStrength === 3 ? 'text-amber-400' : 'text-green-400'
                        }`}>
                          {getPasswordStrengthText()}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <CriteriaItem
                          met={passwordCriteria.length}
                          text="Mínimo 8 caracteres"
                        />
                        <CriteriaItem
                          met={passwordCriteria.uppercase}
                          text="Una mayúscula"
                        />
                        <CriteriaItem
                          met={passwordCriteria.number}
                          text="Un número"
                        />
                        <CriteriaItem
                          met={passwordCriteria.special}
                          text="Carácter especial"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="confirmPassword" className="block text-sm font-medium text-blue-100 mb-1">
                    Confirmar contraseña
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-blue-300" />
                    </div>
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-10 pr-12 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="••••••••"
                      required
                      autoComplete="new-password"
                      disabled={loading || success}
                    />
                    <button
                      type="button"
                      onClick={toggleConfirmPasswordVisibility}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-blue-300 hover:text-white transition"
                      aria-label={showConfirmPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="bg-blue-900/20 border border-blue-800/30 rounded-lg p-4">
                  <h4 className="font-medium text-blue-200 mb-2 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-300" />
                    Política de Privacidad
                  </h4>
                  <p className="text-xs text-blue-100">
                    Al crear una cuenta, aceptas nuestros{' '}
                    <a href="#" className="text-blue-300 hover:underline">
                      Términos de Servicio
                    </a>{' '}
                    y{' '}
                    <a href="#" className="text-blue-300 hover:underline">
                      Política de Privacidad
                    </a>
                    . Tus datos serán utilizados exclusivamente para proporcionarte los servicios municipales.
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={loading || !isOnline || success}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl transition duration-200 transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <Loader className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" />
                      Registrando cuenta...
                    </span>
                  ) : success ? (
                    <span className="flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 mr-2 text-green-300" />
                      ¡Código enviado!
                    </span>
                  ) : (
                    'Enviar código de verificación'
                  )}
                </Button>
              </form>
            </CardContent>

            <CardFooter className="p-6 pt-2">
              <div className="text-center space-y-3">
                <p className="text-blue-200 text-sm">
                  ¿Ya tienes cuenta?{' '}
                  <a
                    href="/login"
                    className="text-white font-medium hover:text-blue-300 transition"
                    onClick={(e) => {
                      if (!isOnline) {
                        e.preventDefault();
                        setError('No hay conexión a internet. Verifica tu conexión para iniciar sesión.');
                      }
                    }}
                  >
                    Iniciar sesión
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


function CriteriaItem({ met, text }) {
  return (
    <div className="flex items-center gap-1.5">
      {met ? (
        <CheckCircle className="w-3 h-3 text-green-400" />
      ) : (
        <div className="w-3 h-3 rounded-full border-2 border-blue-400/50"></div>
      )}
      <span className={`text-xs ${
        met ? 'text-green-400 font-medium' : 'text-blue-300/80'
      }`}>
        {text}
      </span>
    </div>
  );
}