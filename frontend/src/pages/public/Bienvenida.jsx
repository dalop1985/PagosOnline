/* src/pages/public/Bienvenida.jsx */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { api } from '@/utils/api';
import { User, Lock, AlertCircle, RefreshCw, Loader, FileText, Receipt, Download, Printer, Eye, LogOut, Settings, Building2, Clock, Calendar, Search, X, RefreshCw as RefreshIcon, XCircle, Mail, Phone, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function Bienvenida() {
  const navigate = useNavigate();
  const [tramites, setTramites] = useState([]);
  const [estadisticas, setEstadisticas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [configuracion, setConfiguracion] = useState({
    nombre_municipio: 'Municipio de San Pedro',
    iniciales_municipio: 'SP',
    correo_contacto: 'contacto@ayuntamiento.gob.mx',
    telefono_contacto: '(984) 871-0000',
    direccion_palacio: 'Palacio Municipal, Calle Principal #000'
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await api.get('/bienvenida/tramites-estadisticas/');
        setTramites(data.tramites || []);
        setEstadisticas(data.estadisticas || []);

        // Actualizar la configuración si viene en la respuesta
        if (data.configuracion) {
          setConfiguracion(data.configuracion);
        }
      } catch (err) {
        console.error('Error detallado:', err);
        setError(err.message || 'Error al cargar los servicios municipales');
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    if (auth.isAuthenticated()) {
      if (auth.isAdmin()) {
        navigate('/admin/dashboard');
      } else {
        navigate('/contribuyente/dashboard');
      }
    }
  }, [navigate, api]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-900 to-blue-900 text-white">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p>Cargando servicios municipales...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-900 to-blue-900 text-white">
        <div className="text-center p-6 bg-red-900/30 rounded-xl max-w-md">
          <h2 className="text-xl font-bold mb-2">Error al cargar la información</h2>
          <p className="text-red-200 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-blue-900 to-gray-900 text-white">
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
              <span className="text-white font-bold text-xl">{configuracion.iniciales_municipio}</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold">Portal Ciudadano {configuracion.nombre_municipio}</h1>
          </div>
          <div className="flex gap-3">
            <a
              href="/login"
              className="px-4 py-2 rounded-lg font-medium bg-white/10 hover:bg-white/20 border border-white/20 transition"
            >
              Iniciar Sesión
            </a>
            <a
              href="/registro"
              className="px-4 py-2 rounded-lg font-medium bg-blue-600 hover:bg-blue-500 border border-blue-500 transition"
            >
              Registrarse
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10">
        <div className="max-w-7xl mx-auto px-4 py-16 md:py-24 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
            Gestiona tus trámites <span className="text-blue-300">de forma digital</span>
          </h1>
          <p className="text-lg md:text-xl text-blue-100 mb-10 max-w-3xl mx-auto">
            Paga impuestos, tramita licencias y accede a todos los servicios municipales desde un solo lugar.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a
              href="/registro"
              className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-xl font-bold text-lg transition transform hover:-translate-y-0.5 shadow-lg shadow-blue-500/20"
            >
              Comenzar Ahora
            </a>
            <a
              href="#tramites"
              className="bg-transparent border-2 border-white/30 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/10 transition"
            >
              Ver Trámites
            </a>
          </div>
        </div>

        {/* Estadísticas del Municipio */}
        <section className="py-12 bg-black/20">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {estadisticas.map((stat, index) => (
                <div key={index} className="p-4">
                  <div className="text-3xl md:text-4xl font-bold text-blue-300 mb-2">{stat.numero}</div>
                  <div className="text-blue-100">{stat.etiqueta}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Sección de Pagos */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">¿Cómo Realizar Pagos?</h2>
            <div className="grid md:grid-cols-4 gap-8">
              {beneficiosPagos.map((beneficio, index) => (
                <div
                  key={index}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition"
                >
                  <div className="text-3xl mb-4">0{index + 1}</div>
                  <h3 className="text-xl font-bold mb-2">{beneficio.titulo}</h3>
                  <p className="text-blue-100">{beneficio.descripcion}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Sección de Trámites Municipales */}
        <section id="tramites" className="py-16 bg-black/20">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">Trámites y Servicios</h2>
            <div className="space-y-12">
              {tramites.map((categoria, catIndex) => (
                <div key={catIndex}>
                  <h3 className="text-2xl font-bold mb-6 text-blue-300">{categoria.categoria}</h3>
                  <p className="text-blue-200 mb-6 text-center">{categoria.descripcion}</p>
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {categoria.servicios.map((servicio, servIndex) => (
                      <div
                        key={servIndex}
                        className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition cursor-pointer"
                      >
                        <div className="text-3xl mb-4">{servicio.icono}</div>
                        <h4 className="text-lg font-bold mb-2">{servicio.nombre}</h4>
                        <p className="text-blue-100 text-sm">{servicio.descripcion}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Simplificada */}
        <section className="py-16">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-8">Preguntas Frecuentes</h2>
            <div className="space-y-4">
              <details className="bg-white/5 p-5 rounded-xl cursor-pointer">
                <summary className="font-bold text-lg">¿Es seguro realizar pagos en línea?</summary>
                <p className="text-blue-100 mt-2">Sí, todos los pagos se procesan con encriptación de nivel bancario y cumplen con las normativas de seguridad.</p>
              </details>
              <details className="bg-white/5 p-5 rounded-xl cursor-pointer">
                <summary className="font-bold text-lg">¿Puedo descargar mis recibos?</summary>
                <p className="text-blue-100 mt-2">Sí, todos los recibos y facturas están disponibles en tu historial de pagos y puedes descargarlos en PDF/XML.</p>
              </details>
              <details className="bg-white/5 p-5 rounded-xl cursor-pointer">
                <summary className="font-bold text-lg">¿Qué formas de pago están disponibles?</summary>
                <p className="text-blue-100 mt-2">Tarjetas de débito/crédito, transferencia bancaria y OXXO Pay.</p>
              </details>
            </div>
          </div>
        </section>

        {/* Sección de Contacto */}
        <section id="contacto" className="py-16 bg-gradient-to-r from-blue-900 to-gray-900">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">¿Necesitas Ayuda?</h2>
              <p className="text-blue-200 max-w-2xl mx-auto">
                Contáctanos y nuestro equipo de soporte te responderá lo antes posible.
                Estamos comprometidos con brindarte la mejor atención.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-12">
              {/* Información de Contacto */}
              <div className="space-y-8">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
                    <Mail className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-1">Correo Electrónico</h3>
                    <p className="text-blue-200">{configuracion.correo_contacto}</p>
                    <p className="text-blue-300 text-sm mt-1">Respuesta en menos de 24 horas</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
                    <Phone className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-1">Teléfono</h3>
                    <p className="text-blue-200">{configuracion.telefono_contacto}</p>
                    <p className="text-blue-300 text-sm mt-1">Lunes a Viernes: 8:00 AM - 6:00 PM</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-1">Dirección</h3>
                    <p className="text-blue-200">{configuracion.direccion_palacio}</p>
                    <p className="text-blue-200">{configuracion.nombre_municipio}, Quintana Roo, México</p>
                  </div>
                </div>

                {/* Horario de Atención */}
                <div className="mt-8 p-4 bg-black/30 rounded-xl border border-blue-500/30">
                  <h4 className="text-lg font-bold text-blue-300 mb-2">Horario de Atención</h4>
                  <ul className="space-y-1 text-blue-100">
                    <li>• Lunes a Viernes: 8:00 AM - 6:00 PM</li>
                    <li>• Sábados: 9:00 AM - 2:00 PM</li>
                    <li>• Domingos y días festivos: Cerrado</li>
                  </ul>
                </div>
              </div>

              {/* Formulario de Contacto */}
              <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-white/10">
                <h3 className="text-2xl font-bold mb-6 text-center">Envíanos un Mensaje</h3>

                <form className="space-y-4">
                  <div>
                    <label htmlFor="nombre" className="block text-sm font-medium mb-1">Nombre completo</label>
                    <input
                      type="text"
                      id="nombre"
                      className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/20 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                      placeholder="Tu nombre completo"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium mb-1">Correo electrónico</label>
                    <input
                      type="email"
                      id="email"
                      className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/20 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                      placeholder="tu@email.com"
                    />
                  </div>

                  <div>
                    <label htmlFor="asunto" className="block text-sm font-medium mb-1">Asunto</label>
                    <select
                      id="asunto"
                      className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/20 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition appearance-none"
                    >
                      <option value="">Selecciona un asunto</option>
                      <option value="Soporte técnico">Soporte técnico</option>
                      <option value="Consulta de trámites">Consulta de trámites</option>
                      <option value="Problemas con pagos">Problemas con pagos</option>
                      <option value="Sugerencias">Sugerencias</option>
                      <option value="Otro">Otro asunto</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="mensaje" className="block text-sm font-medium mb-1">Mensaje</label>
                    <textarea
                      id="mensaje"
                      rows="5"
                      className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/20 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition resize-none"
                      placeholder="Describe tu consulta o problema..."
                    ></textarea>
                    <p className="text-xs text-blue-300 mt-1">Mínimo 10 caracteres</p>
                  </div>

                  <button
                    type="submit"
                    className={`w-full py-3 px-4 rounded-xl font-bold text-lg transition transform ${
                      'bg-blue-600 hover:bg-blue-500 text-white hover:-translate-y-0.5'
                    }`}
                  >
                    Enviar Mensaje
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 py-8 text-center text-blue-200/80">
        <div className="max-w-4xl mx-auto px-4">
          <p className="mb-4">¿Necesitas ayuda?</p>
          <p className="font-medium">{configuracion.correo_contacto} | Tel: {configuracion.telefono_contacto}</p>
          <p className="mt-6 text-sm">
            © {new Date().getFullYear()} Gobierno Municipal de {configuracion.nombre_municipio}. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}

// Beneficios de los pagos (estático)
const beneficiosPagos = [
  { titulo: "Fácil y Rápido", descripcion: "Paga en menos de 3 minutos desde tu celular." },
  { titulo: "Seguro", descripcion: "Tus datos están protegidos con encriptación bancaria." },
  { titulo: "Confirmación Inmediata", descripcion: "Recibe tu recibo digital al instante." },
  { titulo: "24/7 Disponible", descripcion: "Accede y paga en cualquier momento." }
];

// Componentes de iconos reutilizables




