/* src/layouts/ContribuyenteLayout.jsx */
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { api } from '@/utils/api';
import { User, Settings, LogOut, Bell, Search, Menu, Home, FileText, Clock, Building2, Receipt, DollarSign, AlertCircle, Info, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export default function ContribuyenteLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [adeudosPendientes, setAdeudosPendientes] = useState(0);

  useEffect(() => {
    const currentUser = auth.getCurrentUser();
    if (!currentUser || !auth.isContribuyente()) {
      navigate('/login');
      return;
    }
    setUser(currentUser);
  }, [navigate]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const notifResponse = await api.get('/contacto/notificaciones/');
        const notifs = notifResponse?.notificaciones || [];
        setNotifications(notifs);
        setAdeudosPendientes(notifs.filter(n => n.tipo === 'recordatorio').length);

      } catch (err) {
        console.error('Error al cargar datos del usuario:', err);
      }
    };

    if (user) {
      fetchData();
      const interval = setInterval(fetchData, 60000); // Actualizar cada minuto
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
      navigate(`/contribuyente/buscar?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleNotificationClick = (notificationId) => {
    // Marcar como leída y navegar al detalle
    setNotifications(prev =>
      prev.map(n => n.id === notificationId ? { ...n, leida: true } : n)
    );
    navigate(`/notificaciones/${notificationId}`);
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
              <Home className="w-4 h-4 text-blue-300" />
            </div>
            <h1 className="text-lg font-bold text-white">Portal Contribuyente</h1>
          </div>

          <nav className="space-y-1">
            <SidebarItem
              icon={<Home className="w-4 h-4" />}
              text="Dashboard"
              active={location.pathname === '/contribuyente/dashboard'}
              onClick={() => navigate('/contribuyente/dashboard')}
            />
            <SidebarItem
              icon={<FileText className="w-4 h-4" />}
              text="Nuevo Trámite"
              active={location.pathname === '/nuevo-tramite'}
              onClick={() => navigate('/nuevo-tramite')}
              badge={adeudosPendientes > 0 ? adeudosPendientes.toString() : null}
            />
            <SidebarItem
              icon={<Clock className="w-4 h-4" />}
              text="Próximos Pagos"
              active={location.pathname === '/proximos-pagos'}
              onClick={() => navigate('/proximos-pagos')}
            />
            <SidebarItem
              icon={<Receipt className="w-4 h-4" />}
              text="Historial de Pagos"
              active={location.pathname === '/historial-pagos'}
              onClick={() => navigate('/historial-pagos')}
            />
            <SidebarItem
              icon={<Building2 className="w-4 h-4" />}
              text="Mis Predios"
              active={location.pathname === '/mis-predios'}
              onClick={() => navigate('/mis-predios')}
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
                <p className="text-xs text-blue-300/80">Contribuyente</p>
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
                icon={<Home className="w-4 h-4" />}
                text="Dashboard"
                active={location.pathname === '/contribuyente/dashboard'}
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate('/contribuyente/dashboard');
                }}
              />
              <SidebarItem
                icon={<FileText className="w-4 h-4" />}
                text="Nuevo Trámite"
                active={location.pathname === '/nuevo-tramite'}
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate('/nuevo-tramite');
                }}
                badge={adeudosPendientes > 0 ? adeudosPendientes.toString() : null}
              />
              <SidebarItem
                icon={<Clock className="w-4 h-4" />}
                text="Próximos Pagos"
                active={location.pathname === '/proximos-pagos'}
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate('/proximos-pagos');
                }}
              />
              <SidebarItem
                icon={<Receipt className="w-4 h-4" />}
                text="Historial de Pagos"
                active={location.pathname === '/historial-pagos'}
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate('/historial-pagos');
                }}
              />
              <SidebarItem
                icon={<Building2 className="w-4 h-4" />}
                text="Mis Predios"
                active={location.pathname === '/mis-predios'}
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate('/mis-predios');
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
                  <p className="text-xs text-blue-300/80">Contribuyente</p>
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
                  <Home className="w-4 h-4 text-blue-300" />
                </div>
                <h1 className="text-lg font-bold text-white hidden sm:block">Portal Contribuyente</h1>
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
                  placeholder="Buscar trámites, pagos, etc..."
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
                              notification.tipo === 'pago' ? 'bg-green-500/20' :
                              notification.tipo === 'recordatorio' ? 'bg-amber-500/20' :
                              notification.tipo === 'error' ? 'bg-red-500/20' :
                              'bg-blue-500/20'
                            }`}>
                              {notification.tipo === 'pago' ? (
                                <DollarSign className="w-4 h-4 text-green-300" />
                              ) : notification.tipo === 'recordatorio' ? (
                                <Clock className="w-4 h-4 text-amber-300" />
                              ) : notification.tipo === 'error' ? (
                                <AlertCircle className="w-4 h-4 text-red-300" />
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
                                  {new Date(notification.fecha).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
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
                    onSelect={() => navigate('/notificaciones')}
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
                    <p className="text-xs text-blue-300/80">Contribuyente</p>
                  </div>

                  <DropdownMenuItem
                    onSelect={() => navigate('/perfil')}
                    className="cursor-pointer text-blue-200 hover:text-white hover:bg-white/5"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Mi perfil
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
          <p>© {new Date().getFullYear()} Portal Contribuyente - {import.meta.env.VITE_MUNICIPIO}</p>
        </footer>
      </div>
    </div>
  );
}

function SidebarItem({ icon, text, active, onClick, badge }) {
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
      <span className="flex-1">{text}</span>
      {badge && (
        <Badge
          variant={parseInt(badge) > 0 ? 'destructive' : 'secondary'}
          className="text-[0.7rem] px-2 min-w-[1.5rem] h-5 flex items-center justify-center"
        >
          {badge}
        </Badge>
      )}
    </button>
  );
}
function DollarSign() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2-.89 2-2a2 2 0 00-2-2 2 2 0 00-2 2c0 1.11.89 2 2 2zm0 12a4 4 0 100-8 4 4 0 000 8z" />
    </svg>
  );
}