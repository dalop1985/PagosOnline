// src/App.jsx (COMPLETO - Corregido)
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { useEffect, useState, lazy, Suspense } from 'react';
import { api } from '@/utils/api';

const Bienvenida = lazy(() => import('./pages/public/Bienvenida'));
const Login = lazy(() => import('./pages/auth/Login'));
const RegistroPaso1 = lazy(() => import('./pages/auth/RegistroPaso1'));
const Verificacion = lazy(() => import('./pages/auth/Verificacion'));
const CompletarPerfil = lazy(() => import('./pages/auth/CompletarPerfil'));
const RecuperarContrasena = lazy(() => import('./pages/auth/RecuperarContrasena'));

const DashboardContribuyente = lazy(() => import('./pages/contribuyente/DashboardContribuyente'));
const NuevoTramite = lazy(() => import('./pages/contribuyente/NuevoTramite'));
const DetalleAdeudo = lazy(() => import('./pages/contribuyente/DetalleAdeudo'));
const HistorialPagos = lazy(() => import('./pages/contribuyente/HistorialPagos'));
const PagoDetalle = lazy(() => import('./pages/contribuyente/PagoDetalle'));

const DashboardAdmin = lazy(() => import('./pages/administrador/DashboardAdmin'));

// Componente para proteger rutas de contribuyente
const ProtectedContribuyente = ({ children }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = auth.getCurrentUser();
        if (!currentUser || !auth.isContribuyente()) {
          navigate('/login', { replace: true });
          return;
        }

        // Verificar si la sesión es válida
        const isValid = await auth.refreshUser();
        if (!isValid) {
          auth.logout();
          navigate('/login', { replace: true });
          return;
        }
      } catch (error) {
        console.error('Error en verificación de autenticación:', error);
        auth.logout();
        navigate('/login', { replace: true });
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-blue-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-blue-200">Cargando...</p>
        </div>
      </div>
    );
  }

  return children;
};

// Componente para proteger rutas de admin
const ProtectedAdmin = ({ children }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = auth.getCurrentUser();
        if (!currentUser || !auth.isAdmin()) {
          navigate('/login', { replace: true });
          return;
        }

        // Verificar si la sesión es válida
        const isValid = await auth.refreshUser();
        if (!isValid) {
          auth.logout();
          navigate('/login', { replace: true });
          return;
        }
      } catch (error) {
        console.error('Error en verificación de autenticación admin:', error);
        auth.logout();
        navigate('/login', { replace: true });
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-blue-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-blue-200">Cargando...</p>
        </div>
      </div>
    );
  }

  return children;
};

// Componente para redirigir si ya está autenticado
const RedirectIfAuth = ({ children }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = auth.getCurrentUser();
        if (currentUser) {
          if (auth.isAdmin()) {
            navigate('/admin/dashboard', { replace: true });
          } else if (auth.isContribuyente()) {
            navigate('/contribuyente/dashboard', { replace: true });
          }
        }
      } catch (error) {
        console.error('Error en verificación de autenticación redirect:', error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-blue-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-blue-200">Cargando...</p>
        </div>
      </div>
    );
  }

  return children;
};

function App() {
  useEffect(() => {
    const handleError = (event) => {
      try {
        const message = event?.message || 'Error desconocido';
        const source = event?.filename || '';
        const context = {
          modulo: 'frontend.global',
          source,
          timestamp: new Date().toISOString()
        };
        api.logError(new Error(message), context);
      } catch (_) {}
    };

    const handleRejection = (event) => {
      try {
        const reason = event?.reason?.message || event?.reason || 'Rechazo no manejado';
        const context = {
          modulo: 'frontend.global.unhandledrejection',
          timestamp: new Date().toISOString()
        };
        api.logError(new Error(String(reason)), context);
      } catch (_) {}
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleRejection);
    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleRejection);
    };
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/" element={
          <RedirectIfAuth>
            <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-blue-900"><div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div></div>}>
              <Bienvenida />
            </Suspense>
          </RedirectIfAuth>
        } />
        <Route path="/login" element={
          <RedirectIfAuth>
            <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-blue-900"><div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div></div>}>
              <Login />
            </Suspense>
          </RedirectIfAuth>
        } />
        <Route path="/registro" element={
          <RedirectIfAuth>
            <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-blue-900"><div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div></div>}>
              <RegistroPaso1 />
            </Suspense>
          </RedirectIfAuth>
        } />
        <Route path="/verificar" element={
          <RedirectIfAuth>
            <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-blue-900"><div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div></div>}>
              <Verificacion />
            </Suspense>
          </RedirectIfAuth>
        } />
        <Route path="/completar-perfil" element={
          <RedirectIfAuth>
            <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-blue-900"><div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div></div>}>
              <CompletarPerfil />
            </Suspense>
          </RedirectIfAuth>
        } />
        <Route path="/recuperar-contrasena" element={
          <RedirectIfAuth>
            <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-blue-900"><div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div></div>}>
              <RecuperarContrasena />
            </Suspense>
          </RedirectIfAuth>
        } />

        {/* Rutas protegidas - Contribuyente */}
        <Route path="/contribuyente/dashboard" element={
          <ProtectedContribuyente>
            <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-blue-900"><div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div></div>}>
              <DashboardContribuyente />
            </Suspense>
          </ProtectedContribuyente>
        } />
        <Route path="/nuevo-tramite" element={
          <ProtectedContribuyente>
            <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-blue-900"><div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div></div>}>
              <NuevoTramite />
            </Suspense>
          </ProtectedContribuyente>
        } />
        <Route path="/detalle-adeudo" element={
          <ProtectedContribuyente>
            <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-blue-900"><div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div></div>}>
              <DetalleAdeudo />
            </Suspense>
          </ProtectedContribuyente>
        } />
        <Route path="/historial-pagos" element={
          <ProtectedContribuyente>
            <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-blue-900"><div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div></div>}>
              <HistorialPagos />
            </Suspense>
          </ProtectedContribuyente>
        } />
        <Route path="/pago-detalle" element={
          <ProtectedContribuyente>
            <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-blue-900"><div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div></div>}>
              <PagoDetalle />
            </Suspense>
          </ProtectedContribuyente>
        } />

        {/* Rutas protegidas - Administrador */}
        <Route path="/admin/dashboard" element={
          <ProtectedAdmin>
            <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-blue-900"><div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div></div>}>
              <DashboardAdmin />
            </Suspense>
          </ProtectedAdmin>
        } />

        {/* Redirección por defecto */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;