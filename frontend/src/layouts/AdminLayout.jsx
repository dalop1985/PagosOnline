/* src/layouts/AdminLayout.jsx */
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { api } from '@/utils/api';
import { User, Settings, LogOut, Bell, Search, Menu, BarChart3, FileText, Users, X, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export default function AdminLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const currentUser = auth.getCurrentUser();
    if (!currentUser || !auth.isAdmin()) {
      navigate('/login');
      return;
    }
    setUser(currentUser);
  }, [navigate]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await api.get('/logs/admin/notificaciones/');
        setNotifications(response?.notificaciones || []);
      } catch (err) {
        console.error('Error al cargar notificaciones:', err);
      }
    };

    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 60000); // Actualizar cada minuto
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleLogout = () => {
    auth.logout();
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/admin/buscar?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleNotificationClick = (notificationId) => {
    setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, leida: true } : n));
    const notif = notifications.find(n => n.id === notificationId);
    if (notif && typeof notif.id === 'string' && notif.id.startsWith('log-')) {
      const errorId = notif.id.replace('log-', '');
      navigate(`/admin/logs/detalle/${errorId}`);
    } else {
      navigate('/admin/logs/admin');
    }
  };

  const unreadNotifications = notifications.filter(n => !n.leida).length;

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex">
      {/* Sidebar - Version desktop */}
      <aside className="hidden lg:block w-64 bg-black/40 backdrop-blur-sm border-r border-white/10 h-screen">
        <div className="p-4">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <Settings className="w-4 h-4 text-blue-300" />
            </div>
            <h1 className="text-lg font-bold text-white">Panel de Administración</h1>
          </div>

          <nav className="space-y-1">
            <SidebarItem
              icon={<BarChart3 className="w-4 h-4" />}
              text="Dashboard"
              active={location.pathname === '/admin/dashboard'}
              onClick={() => navigate('/admin/dashboard')}
            />
            <SidebarItem
              icon={<FileText className="w-4 h-4" />}
              text="Logs de Errores"
              active={location.pathname.startsWith('/admin/logs')}
              onClick={() => navigate('/admin/logs/admin')}
            />
            <SidebarItem
              icon={<Users className="w-4 h-4" />}
              text="Usuarios"
              active={location.pathname.startsWith('/admin/usuarios')}
              onClick={() => navigate('/admin/usuarios')}
            />
            <SidebarItem
              icon={<Settings className="w-4 h-4" />}
              text="Configuración"
              active={location.pathname.startsWith('/admin/configuracion')}
              onClick={() => navigate('/admin/configuracion')}
            />
            <SidebarItem
              icon={<Bell className="w-4 h-4" />}
              text="Notificaciones"
              active={location.pathname.startsWith('/admin/notificaciones')}
              onClick={() => navigate('/admin/notificaciones')}
            />
          </nav>
        </div>

        <div className="absolute bottom-4 left-4 right-4 p-4 border-t border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                <User className="w-4 h-4 text-blue-300" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">{user.full_name || user.email}</p>
                <p className="text-xs text-blue-300/80">Administrador</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-red-300 hover:text-red-100 hover:bg-red-500/10"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Sidebar - Version mobile (drawer) */}
      <div className={`lg:hidden fixed inset-0 z-40 bg-black/80 backdrop-blur-sm transform ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300`}>
        <div className="w-64 h-full bg-gray-900 border-r border-white/10">
          <div className="p-4">
            <button
              onClick={() => setIsMenuOpen(false)}
              className="text-blue-200 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mt-6 space-y-1">
              <SidebarItem
                icon={<BarChart3 className="w-4 h-4" />}
                text="Dashboard"
                active={location.pathname === '/admin/dashboard'}
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate('/admin/dashboard');
                }}
              />
              <SidebarItem
                icon={<FileText className="w-4 h-4" />}
                text="Logs de Errores"
                active={location.pathname.startsWith('/admin/logs')}
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate('/admin/logs/admin');
                }}
              />
              <SidebarItem
                icon={<Users className="w-4 h-4" />}
                text="Usuarios"
                active={location.pathname.startsWith('/admin/usuarios')}
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate('/admin/usuarios');
                }}
              />
              <SidebarItem
                icon={<Settings className="w-4 h-4" />}
                text="Configuración"
                active={location.pathname.startsWith('/admin/configuracion')}
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate('/admin/configuracion');
                }}
              />
              <SidebarItem
                icon={<Bell className="w-4 h-4" />}
                text="Notificaciones"
                active={location.pathname.startsWith('/admin/notificaciones')}
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate('/admin/notificaciones');
                }}
              />
            </div>
          </div>

          <div className="absolute bottom-4 left-4 right-4 p-4 border-t border-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <User className="w-4 h-4 text-blue-300" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{user.full_name || user.email}</p>
                  <p className="text-xs text-blue-300/80">Administrador</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-300 hover:text-red-100 hover:bg-red-500/10"
                onClick={() => {
                  setIsMenuOpen(false);
                  handleLogout();
                }}
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="flex-1 flex flex-col">
        <header className="relative z-30 p-4 border-b border-white/10 bg-black/40 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3 lg:hidden">
              <Button
                variant="ghost"
                size="icon"
                className="text-blue-200 hover:text-white hover:bg-white/10"
                onClick={() => setIsMenuOpen(true)}
              >
                <Menu className="w-5 h-5" />
              </Button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <Settings className="w-4 h-4 text-blue-300" />
                </div>
                <h1 className="text-lg font-bold text-white hidden sm:block">Panel de Administración</h1>
              </div>
            </div>

            <form onSubmit={handleSearch} className="hidden md:block">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-blue-300/60" />
                </div>
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar..."
                  className="pl-10 w-64 bg-white/5 border-white/20 text-white placeholder-blue-300/60"
                />
              </div>
            </form>

            <div className="flex items-center gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="relative text-blue-200 hover:text-white hover:bg-white/10"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadNotifications > 0 && (
                      <Badge
                        variant="destructive"
                        className="absolute top-1 right-1 text-[0.6rem] px-1.5 min-w-[1.2rem] h-4 flex items-center justify-center"
                      >
                        {unreadNotifications}
                      </Badge>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-80 bg-black/90 backdrop-blur-sm border border-white/10 text-blue-100"
                >
                  <div className="p-3 border-b border-white/10">
                    <h3 className="font-medium flex items-center gap-2">
                      <Bell className="w-4 h-4 text-blue-300" />
                      Notificaciones ({unreadNotifications})
                    </h3>
                  </div>

                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-blue-300/80">
                      No hay notificaciones nuevas
                    </div>
                  ) : (
                    <div className="max-h-60 overflow-y-auto">
                      {notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`p-3 hover:bg-white/5 cursor-pointer transition ${
                            !notification.leida ? 'bg-blue-900/30 border-l-2 border-blue-500' : ''
                          }`}
                          onClick={() => handleNotificationClick(notification.id)}
                        >
                          <div className="flex gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                              notification.tipo === 'error' ? 'bg-red-500/20' :
                              notification.tipo === 'warning' ? 'bg-amber-500/20' :
                              'bg-blue-500/20'
                            }`}>
                              {notification.tipo === 'error' ? (
                                <AlertCircle className="w-4 h-4 text-red-300" />
                              ) : notification.tipo === 'warning' ? (
                                <AlertTriangle className="w-4 h-4 text-amber-300" />
                              ) : (
                                <Info className="w-4 h-4 text-blue-300" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between">
                                <h4 className={`font-medium ${
                                  !notification.leida ? 'text-white' : 'text-blue-200'
                                }`}>
                                  {notification.titulo}
                                </h4>
                                <span className="text-xs text-blue-300/80 whitespace-nowrap">
                                  {new Date(notification.timestamp).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className={`text-sm mt-1 line-clamp-2 ${
                                !notification.leida ? 'text-blue-100' : 'text-blue-300/80'
                              }`}>
                                {notification.mensaje}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <DropdownMenuSeparator className="bg-white/10" />

                  <DropdownMenuItem
                    onSelect={() => navigate('/admin/logs/admin')}
                    className="cursor-pointer text-blue-200 hover:text-white hover:bg-white/5"
                  >
                    Ver todas las notificaciones
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-blue-200 hover:text-white hover:bg-white/10"
                  >
                    <User className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-48 bg-black/90 backdrop-blur-sm border border-white/10 text-blue-100"
                >
                  <div className="p-3 border-b border-white/10">
                    <p className="font-medium text-white">{user.full_name || user.email}</p>
                    <p className="text-xs text-blue-300/80">Administrador</p>
                  </div>

                  <DropdownMenuItem
                    onSelect={() => navigate('/admin/perfil')}
                    className="cursor-pointer text-blue-200 hover:text-white hover:bg-white/5"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Configuración
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onSelect={handleLogout}
                    className="cursor-pointer text-red-300 hover:text-red-100 hover:bg-red-500/10"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>

        <footer className="relative z-20 py-4 text-center text-blue-200/80 text-sm border-t border-white/10">
          <p>© {new Date().getFullYear()} Sistema de Administración - Portal Ciudadano {import.meta.env.VITE_MUNICIPIO}</p>
        </footer>
      </div>
    </div>
  );
}

function SidebarItem({ icon, text, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition ${
        active
          ? 'bg-blue-900/50 text-white font-medium'
          : 'text-blue-200 hover:bg-white/5 hover:text-white'
      }`}
    >
      {icon}
      <span>{text}</span>
    </button>
  );
}