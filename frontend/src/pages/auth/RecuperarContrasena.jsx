/* src/pages/auth/RecuperarContrasena.jsx */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { api } from '@/utils/api';
import { Mail, AlertCircle, RefreshCw, CheckCircle, Loader, Key, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';

export default function RecuperarContrasena() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(api.isOnline());
  const [step, setStep] = useState(1); // 1: solicitud, 2: verificación, 3: nueva contraseña
  const [codigo, setCodigo] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [codigoEnviado, setCodigoEnviado] = useState(false);
  const [tiempoEspera, setTiempoEspera] = useState(0);

  useEffect(() => {
    const unsubscribe = api.onConnectionChange((status) => {
      setIsOnline(status);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let timer;
    if (tiempoEspera > 0) {
      timer = setTimeout(() => setTiempoEspera(prev => prev - 1), 1000);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [tiempoEspera]);

  const handleSolicitarCodigo = async (e) => {
    e.preventDefault();

    if (!isOnline) {
      setError('No hay conexión a internet. Verifica tu conexión e intenta nuevamente.');
      return;
    }

    if (!email.trim()) {
      setError('Por favor ingresa tu correo electrónico');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Por favor ingresa un correo electrónico válido');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await api.post('/auth/password-reset/request/', {
        email: email.trim().toLowerCase()
      });

      setCodigoEnviado(true);
      setStep(2);
      setTiempoEspera(60); // 60 segundos de espera
      setError(null);
    } catch (err) {
      console.error('Error al solicitar código:', err);

      let errorMessage = 'Error al solicitar código de recuperación. Por favor intenta nuevamente.';

      if (err.response?.status === 404) {
        errorMessage = 'El correo electrónico no está registrado en nuestro sistema.';
      } else if (err.response?.status === 503 || err.isDbError) {
        errorMessage = 'Error de conexión a la base de datos. Por favor intenta más tarde.';
      } else if (err.message?.includes('Network Error') || !isOnline) {
        errorMessage = 'Error de conexión. Verifica tu internet e intenta nuevamente.';
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleVerificarCodigo = async (e) => {
    e.preventDefault();

    if (!isOnline) {
      setError('No hay conexión a internet. Verifica tu conexión e intenta nuevamente.');
      return;
    }

    if (!codigo.trim()) {
      setError('Por favor ingresa el código de verificación');
      return;
    }

    if (codigo.trim().length !== 6) {
      setError('El código debe tener 6 dígitos');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await api.post('/auth/password-reset/verify/', {
        email: email.trim().toLowerCase(),
        codigo: codigo.trim(),
        nueva_password: 'temporal' // Solo para verificar el código
      });

      setStep(3);
      setError(null);
    } catch (err) {
      console.error('Error al verificar código:', err);

      let errorMessage = 'Código de verificación inválido o expirado.';

      if (err.response?.status === 400) {
        errorMessage = err.response.data.error || 'Código inválido. Por favor verifica los dígitos.';
      } else if (err.response?.status === 404) {
        errorMessage = 'El correo electrónico no está registrado.';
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

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (!isOnline) {
      setError('No hay conexión a internet. Verifica tu conexión e intenta nuevamente.');
      return;
    }

    if (!nuevaPassword || !confirmarPassword) {
      setError('Por favor completa todos los campos de contraseña');
      return;
    }

    if (nuevaPassword.length < 8 || !/[A-Z]/.test(nuevaPassword) || !/\d/.test(nuevaPassword)) {
      setError('La contraseña debe tener al menos 8 caracteres, una mayúscula y un número.');
      return;
    }

    if (nuevaPassword !== confirmarPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await api.post('/auth/password-reset/verify/', {
        email: email.trim().toLowerCase(),
        codigo: codigo.trim(),
        nueva_password: nuevaPassword
      });

      setSuccess(true);

      // Redirigir a login después de 3 segundos
      setTimeout(() => {
        navigate('/login', {
          state: {
            successMessage: '¡Tu contraseña ha sido actualizada exitosamente! Ahora puedes iniciar sesión con tu nueva contraseña.'
          },
          replace: true
        });
      }, 3000);
    } catch (err) {
      console.error('Error al cambiar contraseña:', err);

      let errorMessage = 'Error al actualizar la contraseña. Por favor intenta nuevamente.';

      if (err.response?.status === 400) {
        errorMessage = err.response.data.error || 'Error en los datos proporcionados.';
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

  const handleReenviarCodigo = async () => {
    if (tiempoEspera > 0 || loading) return;

    setLoading(true);
    setError(null);

    try {
      await api.post('/auth/password-reset/request/', {
        email: email.trim().toLowerCase()
      });

      setTiempoEspera(60);
      setError(null);
    } catch (err) {
      console.error('Error al reenviar código:', err);
      setError('Error al reenviar el código. Por favor intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const isValidEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <form onSubmit={handleSolicitarCodigo} className="space-y-5">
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
                  className="w-full pl-10 bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="tu@email.gob.mx"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <p className="text-xs text-blue-300/80">
              Ingresa el correo electrónico asociado a tu cuenta y te enviaremos un código de verificación para restablecer tu contraseña.
            </p>

            <Button
              type="submit"
              disabled={loading || !isOnline}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl transition duration-200"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <Loader className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" />
                  Enviando código...
                </span>
              ) : (
                'Enviar código de verificación'
              )}
            </Button>
          </form>
        );

      case 2:
        return (
          <form onSubmit={handleVerificarCodigo} className="space-y-5">
            <div>
              <Label htmlFor="codigo" className="block text-sm font-medium text-blue-100 mb-1">
                Código de verificación
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Key className="h-5 w-5 text-blue-300" />
                </div>
                <Input
                  id="codigo"
                  type="text"
                  value={codigo}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, '');
                    if (value.length <= 6) {
                      setCodigo(value);
                    }
                  }}
                  className="w-full pl-10 bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-xl text-center"
                  placeholder="••••••"
                  required
                  maxLength={6}
                  disabled={loading}
                />
              </div>
              <p className="mt-1 text-xs text-blue-300/80 text-center">
                Revisa tu bandeja de entrada y spam para encontrar el código
              </p>
            </div>

            {codigoEnviado && (
              <div className="text-center">
                <p className={`text-sm ${tiempoEspera > 0 ? 'text-amber-300' : 'text-blue-300'}`}>
                  {tiempoEspera > 0
                    ? `Puedes solicitar un nuevo código en ${tiempoEspera} segundos`
                    : '¿No recibiste el código?'}
                </p>
                <Button
                  type="button"
                  onClick={handleReenviarCodigo}
                  disabled={tiempoEspera > 0 || loading}
                  variant="link"
                  className="text-blue-300 hover:text-white px-0 mt-1"
                >
                  {tiempoEspera > 0 ? 'Reenviar código' : 'Reenviar código'}
                </Button>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading || !isOnline || codigo.length !== 6}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl transition duration-200"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <Loader className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" />
                  Verificando código...
                </span>
              ) : (
                'Verificar código'
              )}
            </Button>
          </form>
        );

      case 3:
        return (
          <form onSubmit={handleChangePassword} className="space-y-5">
            <div>
              <Label htmlFor="nuevaPassword" className="block text-sm font-medium text-blue-100 mb-1">
                Nueva contraseña
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-blue-300" />
                </div>
                <Input
                  id="nuevaPassword"
                  type="password"
                  value={nuevaPassword}
                  onChange={(e) => setNuevaPassword(e.target.value)}
                  className="w-full pl-10 bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="••••••••"
                  required
                  disabled={loading}
                />
              </div>
              <p className="mt-1 text-xs text-blue-300/80">
                Mínimo 8 caracteres, al menos una mayúscula y un número
              </p>
            </div>

            <div>
              <Label htmlFor="confirmarPassword" className="block text-sm font-medium text-blue-100 mb-1">
                Confirmar contraseña
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-blue-300" />
                </div>
                <Input
                  id="confirmarPassword"
                  type="password"
                  value={confirmarPassword}
                  onChange={(e) => setConfirmarPassword(e.target.value)}
                  className="w-full pl-10 bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="••••••••"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading || !isOnline}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl transition duration-200"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <Loader className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" />
                  Actualizando contraseña...
                </span>
              ) : (
                'Actualizar contraseña'
              )}
            </Button>
          </form>
        );

      default:
        return null;
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex flex-col items-center justify-center p-4">
        <div className="text-center max-w-md w-full">
          <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center rounded-full bg-green-500/20">
            <CheckCircle className="w-8 h-8 text-green-300" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">¡Contraseña actualizada!</h1>
          <p className="text-blue-200 mb-6">
            Tu contraseña ha sido cambiada exitosamente. Serás redirigido al inicio de sesión en unos momentos...
          </p>
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-t-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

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
            <button
              onClick={() => navigate('/login')}
              className="text-blue-200 hover:text-white p-1.5 hover:bg-white/10 rounded-full transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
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
                  <Key className="w-6 h-6 text-blue-300" />
                </div>
              </div>
              <h1 className="text-2xl font-bold text-white">
                {step === 1 ? 'Recuperar contraseña' :
                 step === 2 ? 'Verificar identidad' :
                 'Nueva contraseña'}
              </h1>
              <p className="text-blue-200 mt-1">
                {step === 1 ? 'Ingresa tu correo para recibir un código de verificación' :
                 step === 2 ? 'Ingresa el código que enviamos a tu correo' :
                 'Crea una nueva contraseña segura para tu cuenta'}
              </p>
              <Badge variant="secondary" className="mt-2 px-3 py-1 text-xs">
                Paso {step} de 3
              </Badge>
            </CardHeader>

            <CardContent className="p-6">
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

              {renderStep()}
            </CardContent>

            <CardFooter className="p-6 pt-2">
              <div className="text-center space-y-3">
                <p className="text-blue-200 text-sm">
                  ¿Recuerdas tu contraseña?{' '}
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