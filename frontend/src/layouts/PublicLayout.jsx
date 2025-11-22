/* src/layouts/PublicLayout.jsx */
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { api } from '@/utils/api';
import { Moon, Sun, User, Menu, X, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Anuncio } from '@/entities/Anuncio';

export default function PublicLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [theme, setTheme] = useState('light');
  const [anuncios, setAnuncios] = useState([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    // Cargar tema del localStorage o preferencia del sistema
    const savedTheme = localStorage.getItem('theme') ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    setTheme(savedTheme);
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');

    // Cargar anuncios destacados
    const fetchAnuncios = async () => {
      try {
        const response = await api.get('/anuncios/destacados/');
        setAnuncios(response.map(anuncioData => Anuncio.fromAPI(anuncioData)));
      } catch (err) {
        console.error('Error al cargar anuncios:', err);
      }
    };

    fetchAnuncios();
  }, []);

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

      {/* Anuncios destacados */}
      {anuncios.length > 0 && (
        <div className="relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="overflow-hidden rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 shadow-lg">
              <div className="flex animate-marquee whitespace-nowrap py-2">
                {anuncios.map((anuncio, index) => (
                  <div
                    key={index}
                    className="px-4 sm:px-6 py-1 flex items-center cursor-pointer hover:bg-white/10 transition-colors"
                    onClick={() => navigate(`/anuncios/${anuncio.id}`)}
                  >
                    <span className="text-sm font-medium text-white mr-3">★</span>
                    <span className="text-sm font-medium text-white mr-4 sm:mr-6">
                      {anuncio.titulo} - {anuncio.contenido.substring(0, 50)}...
                    </span>
                  </div>
                ))}
                {anuncios.map((anuncio, index) => (
                  <div
                    key={`duplicate-${index}`}
                    className="px-4 sm:px-6 py-1 flex items-center cursor-pointer hover:bg-white/10 transition-colors"
                    onClick={() => navigate(`/anuncios/${anuncio.id}`)}
                  >
                    <span className="text-sm font-medium text-white mr-3">★</span>
                    <span className="text-sm font-medium text-white mr-4 sm:mr-6">
                      {anuncio.titulo} - {anuncio.contenido.substring(0, 50)}...
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header - Desktop */}
      <header className="relative z-10 p-4 border-b border-gray-200 dark:border-white/10">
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
              {import.meta.env.VITE_MUNICIPIO}
            </h1>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <nav className="flex items-center gap-6">
              <NavLink to="/" text="Inicio" />
              <NavLink to="/trámites" text="Trámites" />
              <NavLink to="/servicios" text="Servicios" />
              <NavLink to="/contacto" text="Contacto" />
            </nav>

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

              {auth.isAuthenticated() ? (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigate('/dashboard')}
                  className={cn(
                    "rounded-full",
                    theme === 'light'
                      ? 'text-gray-700 hover:bg-gray-100'
                      : 'text-gray-300 hover:bg-gray-800'
                  )}
                >
                  <User className="h-5 w-5" />
                </Button>
              ) : (
                <Button
                  variant={theme === 'light' ? 'default' : 'outline'}
                  onClick={() => navigate('/login')}
                  className={cn(
                    "rounded-full",
                    theme === 'light'
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'border-blue-500/30 text-blue-300 hover:bg-blue-900/20'
                  )}
                >
                  Iniciar sesión
                </Button>
              )}
            </div>
          </div>

          {/* Header - Mobile */}
          <div className="md:hidden flex items-center gap-2">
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

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMenuOpen(true)}
              className={cn(
                "rounded-full",
                theme === 'light'
                  ? 'text-gray-700 hover:bg-gray-100'
                  : 'text-gray-300 hover:bg-gray-800'
              )}
            >
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden">
          <div className="absolute right-0 top-0 h-full w-64 bg-white dark:bg-gray-900 shadow-xl">
            <div className="p-4 border-b border-gray-200 dark:border-white/10">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-lg",
                    theme === 'light' ? 'bg-blue-600 text-white' : 'bg-blue-900/50 text-blue-200'
                  )}>
                    SP
                  </div>
                  <h2 className={cn(
                    "font-bold",
                    theme === 'light' ? 'text-gray-900' : 'text-white'
                  )}>
                    Menú
                  </h2>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsMenuOpen(false)}
                  className={cn(
                    "rounded-full",
                    theme === 'light'
                      ? 'text-gray-700 hover:bg-gray-100'
                      : 'text-gray-300 hover:bg-gray-800'
                  )}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>

            <div className="p-4 space-y-1">
              <MobileNavLink to="/" text="Inicio" onClick={() => setIsMenuOpen(false)} />
              <MobileNavLink to="/trámites" text="Trámites" onClick={() => setIsMenuOpen(false)} />
              <MobileNavLink to="/servicios" text="Servicios" onClick={() => setIsMenuOpen(false)} />
              <MobileNavLink to="/contacto" text="Contacto" onClick={() => setIsMenuOpen(false)} />

              <div className="border-t border-gray-200 dark:border-white/10 my-3"></div>

              {auth.isAuthenticated() ? (
                <MobileNavLink
                  to="/dashboard"
                  text="Dashboard"
                  icon={<User className="h-4 w-4" />}
                  onClick={() => setIsMenuOpen(false)}
                />
              ) : (
                <>
                  <MobileNavLink
                    to="/login"
                    text="Iniciar sesión"
                    icon={<User className="h-4 w-4" />}
                    onClick={() => setIsMenuOpen(false)}
                  />
                  <MobileNavLink
                    to="/registro"
                    text="Registrarse"
                    icon={<UserPlus className="h-4 w-4" />}
                    onClick={() => setIsMenuOpen(false)}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        {children}
      </main>

      <footer className={cn(
        "relative z-10 py-8 border-t",
        theme === 'light' ? 'border-gray-200 bg-gray-50' : 'border-white/10 bg-gray-900'
      )}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center font-bold",
                  theme === 'light' ? 'bg-blue-600 text-white' : 'bg-blue-900/50 text-blue-200'
                )}>
                  SP
                </div>
                <h3 className={cn(
                  "font-bold text-lg",
                  theme === 'light' ? 'text-gray-900' : 'text-white'
                )}>
                  {import.meta.env.VITE_MUNICIPIO}
                </h3>
              </div>
              <p className={cn(
                "text-sm mb-4",
                theme === 'light' ? 'text-gray-600' : 'text-gray-400'
              )}>
                Gobierno Municipal comprometido con el desarrollo y bienestar de nuestra comunidad.
              </p>
              <div className="flex space-x-4">
                <SocialLink href="#" icon={<Facebook className="h-5 w-5" />} />
                <SocialLink href="#" icon={<Twitter className="h-5 w-5" />} />
                <SocialLink href="#" icon={<Instagram className="h-5 w-5" />} />
                <SocialLink href="#" icon={<Youtube className="h-5 w-5" />} />
              </div>
            </div>

            <div className="md:col-span-1">
              <h3 className={cn(
                "font-bold text-lg mb-4",
                theme === 'light' ? 'text-gray-900' : 'text-white'
              )}>
                Trámites
              </h3>
              <ul className="space-y-2">
                <FooterLink to="/tramites/predial" text="Impuesto Predial" />
                <FooterLink to="/tramites/licencias" text="Licencias de Funcionamiento" />
                <FooterLink to="/tramites/basura" text="Servicio de Basura" />
                <FooterLink to="/tramites/agua" text="Agua Potable" />
                <FooterLink to="/tramites/otros" text="Otros Trámites" />
              </ul>
            </div>

            <div className="md:col-span-1">
              <h3 className={cn(
                "font-bold text-lg mb-4",
                theme === 'light' ? 'text-gray-900' : 'text-white'
              )}>
                Contacto
              </h3>
              <ul className="space-y-2">
                <ContactItem icon={<MapPin className="h-4 w-4" />} text="Palacio Municipal, Calle Principal #000" />
                <ContactItem icon={<Phone className="h-4 w-4" />} text="(984) 871-0000" />
                <ContactItem icon={<Mail className="h-4 w-4" />} text="contacto@ayuntamiento.gob.mx" />
                <ContactItem icon={<Clock className="h-4 w-4" />} text="Lunes a Viernes: 8:00 AM - 6:00 PM" />
              </ul>
            </div>

            <div className="md:col-span-1">
              <h3 className={cn(
                "font-bold text-lg mb-4",
                theme === 'light' ? 'text-gray-900' : 'text-white'
              )}>
                Enlaces de Interés
              </h3>
              <ul className="space-y-2">
                <FooterLink to="/transparencia" text="Transparencia" />
                <FooterLink to="/normatividad" text="Normatividad" />
                <FooterLink to="/presupuesto" text="Presupuesto" />
                <FooterLink to="/organigrama" text="Organigrama" />
                <FooterLink to="/directorios" text="Directorios" />
              </ul>
            </div>
          </div>

          <div className={cn(
            "border-t mt-8 pt-8 text-center text-sm",
            theme === 'light' ? 'border-gray-200 text-gray-600' : 'border-white/10 text-gray-400'
          )}>
            <p>
              © {new Date().getFullYear()} Gobierno Municipal de {import.meta.env.VITE_MUNICIPIO}. Todos los derechos reservados.
            </p>
            <p className="mt-1">
              Portal desarrollado con tecnologías modernas para mejorar la experiencia ciudadana.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function NavLink({ to, text }) {
  const location = useLocation();
  const active = location.pathname === to;
  const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';

  return (
    <a
      href={to}
      className={cn(
        "font-medium text-sm transition-colors",
        active
          ? theme === 'light' ? 'text-blue-600' : 'text-blue-400'
          : theme === 'light' ? 'text-gray-700 hover:text-gray-900' : 'text-gray-300 hover:text-white'
      )}
    >
      {text}
    </a>
  );
}

function MobileNavLink({ to, text, icon, onClick }) {
  const location = useLocation();
  const active = location.pathname === to;
  const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';

  return (
    <a
      href={to}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 p-3 rounded-lg text-sm font-medium transition-colors",
        active
          ? theme === 'light' ? 'bg-blue-50 text-blue-600' : 'bg-blue-900/30 text-blue-300'
          : theme === 'light' ? 'text-gray-700 hover:bg-gray-50' : 'text-gray-300 hover:bg-gray-800'
      )}
    >
      {icon && <div className={cn(
        "w-8 h-8 rounded-lg flex items-center justify-center",
        active
          ? theme === 'light' ? 'bg-blue-100' : 'bg-blue-900/50'
          : theme === 'light' ? 'bg-gray-100' : 'bg-gray-800'
      )}>
        {icon}
      </div>}
      <span>{text}</span>
    </a>
  );
}

function FooterLink({ to, text }) {
  const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';

  return (
    <li>
      <a
        href={to}
        className={cn(
          "text-sm hover:text-blue-500 transition-colors",
          theme === 'light' ? 'text-gray-600' : 'text-gray-400'
        )}
      >
        {text}
      </a>
    </li>
  );
}

function ContactItem({ icon, text }) {
  const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';

  return (
    <li className="flex items-start gap-2">
      <div className={cn(
        "mt-0.5",
        theme === 'light' ? 'text-gray-400' : 'text-gray-500'
      )}>
        {icon}
      </div>
      <span className={cn(
        "text-sm",
        theme === 'light' ? 'text-gray-600' : 'text-gray-400'
      )}>
        {text}
      </span>
    </li>
  );
}

function SocialLink({ href, icon }) {
  const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';

  return (
    <a
      href={href}
      className={cn(
        "p-1.5 rounded-full transition-colors",
        theme === 'light'
          ? 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          : 'text-gray-400 hover:bg-gray-800 hover:text-white'
      )}
    >
      {icon}
    </a>
  );
}

// Componentes de iconos reutilizables








 d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

 d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
    </svg>
  );
}