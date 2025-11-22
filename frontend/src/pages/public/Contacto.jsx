/* src/pages/public/Contacto.jsx */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { api } from '@/utils/api';
import { Mail, Phone, MapPin, Clock, User, FileText, AlertCircle, XCircle, Loader, Send, ArrowLeft, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

export default function Contacto() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    asunto: '',
    mensaje: ''
  });
  const [configuracion, setConfiguracion] = useState({
    nombre_municipio: 'Municipio de San Pedro',
    correo_contacto: 'contacto@ayuntamiento.gob.mx',
    telefono_contacto: '(984) 871-0000',
    direccion_palacio: 'Palacio Municipal, Calle Principal #000'
  });

  useEffect(() => {
    // Verificar autenticación
    if (auth.isAuthenticated()) {
      if (auth.isAdmin()) {
        navigate('/admin/dashboard');
      } else {
        navigate('/contribuyente/dashboard');
      }
    }

    const fetchConfiguracion = async () => {
      try {
        const response = await api.get('/configuracion/municipio/');
        setConfiguracion(response);
      } catch (err) {
        console.error('Error al cargar configuración:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchConfiguracion();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validaciones básicas
    if (!formData.nombre.trim() || !formData.email.trim() || !formData.asunto || !formData.mensaje.trim()) {
      setError('Por favor completa todos los campos');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Por favor ingresa un correo electrónico válido');
      return;
    }

    if (formData.nombre.length < 2) {
      setError('El nombre debe tener al menos 2 caracteres');
      return;
    }

    if (formData.mensaje.length < 10) {
      setError('El mensaje debe tener al menos 10 caracteres');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await api.post('/contacto/enviar-mensaje/', {
        nombre: formData.nombre.trim(),
        email: formData.email.trim(),
        asunto: formData.asunto,
        mensaje: formData.mensaje.trim()
      });

      if (response.message === 'Mensaje enviado') {
        setSuccess(true);
        setFormData({
          nombre: '',
          email: '',
          asunto: '',
          mensaje: ''
        });

        // Ocultar mensaje de éxito después de 5 segundos
        setTimeout(() => {
          setSuccess(false);
        }, 5000);
      } else {
        throw new Error('Respuesta inválida del servidor');
      }
    } catch (err) {
      console.error('Error al enviar mensaje:', err);

      let errorMessage = 'Error al enviar tu mensaje. Por favor intenta nuevamente.';

      if (err.response?.status === 400) {
        errorMessage = err.response.data.error || 'Datos inválidos. Por favor verifica la información.';
      } else if (err.response?.status === 503 || err.isDbError) {
        errorMessage = 'Error de conexión a la base de datos. Por favor intenta más tarde.';
      } else if (err.message?.includes('Network Error')) {
        errorMessage = 'Error de conexión. Verifica tu internet e intenta nuevamente.';
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(null);
  };

  if (loading && !configuracion) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-blue-200">Cargando información de contacto...</p>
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
          backgroundImage: `url("image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.1'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      ></div>

      {/* Header */}
      <header className="relative z-10 p-4 md:p-6 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="text-blue-200 hover:text-white p-1.5 hover:bg-white/10 rounded-full transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
              <span className="text-white font-bold text-xl">{configuracion.iniciales_municipio || 'SP'}</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-white">Contáctanos</h1>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Formulario de contacto */}
            <div className="space-y-6">
              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Mail className="w-6 h-6 text-blue-300" />
                    <h2 className="text-xl font-bold text-white">Formulario de Contacto</h2>
                  </div>
                  <p className="text-blue-200">
                    Llena el siguiente formulario y nuestro equipo te contactará lo antes posible.
                  </p>
                </CardHeader>
                <CardContent className="p-6">
                  {error && (
                    <div className="mb-4 p-3 bg-red-900/20 border border-red-500/30 rounded-lg text-red-200 text-sm">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        <span>{error}</span>
                      </div>
                    </div>
                  )}

                  {success && (
                    <div className="mb-4 p-3 bg-green-900/20 border border-green-500/30 rounded-lg text-green-200 text-sm">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        <span>¡Gracias! Hemos recibido tu mensaje y nos pondremos en contacto contigo pronto.</span>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="nombre" className="text-blue-200 mb-1">Nombre completo <span className="text-red-400">*</span></Label>
                      <Input
                        id="nombre"
                        value={formData.nombre}
                        onChange={(e) => handleChange('nombre', e.target.value)}
                        placeholder="Juan Pérez"
                        className="bg-white/5 border-white/20 text-white placeholder-blue-200/60"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="email" className="text-blue-200 mb-1">Correo electrónico <span className="text-red-400">*</span></Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                        placeholder="tu@email.com"
                        className="bg-white/5 border-white/20 text-white placeholder-blue-200/60"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="asunto" className="text-blue-200 mb-1">Asunto <span className="text-red-400">*</span></Label>
                      <select
                        value={formData.asunto}
                        onChange={(e) => handleChange('asunto', e.target.value)}
                        className="bg-white/5 border border-white/20 text-white rounded-md p-2 w-full"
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
                      <Label htmlFor="mensaje" className="text-blue-200 mb-1">Mensaje <span className="text-red-400">*</span></Label>
                      <Textarea
                        id="mensaje"
                        value={formData.mensaje}
                        onChange={(e) => handleChange('mensaje', e.target.value)}
                        placeholder="Describe tu consulta o problema..."
                        className="bg-white/5 border-white/20 text-white placeholder-blue-200/60 min-h-[120px]"
                        required
                      />
                      <p className="text-xs text-blue-300/80 mt-1">
                        Mínimo 10 caracteres
                      </p>
                    </div>

                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl transition duration-200"
                    >
                      {loading ? (
                        <span className="flex items-center justify-center">
                          <Loader className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" />
                          Enviando mensaje...
                        </span>
                      ) : (
                        <span className="flex items-center justify-center">
                          <Send className="w-4 h-4 mr-2" />
                          Enviar Mensaje
                        </span>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <div className="bg-blue-900/20 border border-blue-800/30 rounded-xl p-4">
                <h3 className="font-medium text-blue-200 mb-2 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-300" />
                  Información importante
                </h3>
                <ul className="list-disc list-inside text-sm text-blue-100 space-y-1">
                  <li>Respondemos en un plazo máximo de 24 horas hábiles</li>
                  <li>En asuntos urgentes, llámanos directamente a nuestros teléfonos</li>
                  <li>No compartimos tus datos personales con terceros</li>
                  <li>Todos los mensajes son confidenciales y seguros</li>
                </ul>
              </div>
            </div>

            {/* Información de contacto */}
            <div className="space-y-6">
              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Phone className="w-6 h-6 text-green-300" />
                    <h2 className="text-xl font-bold text-white">Información de Contacto</h2>
                  </div>
                  <p className="text-blue-200">
                    Comunícate con nosotros a través de los siguientes medios
                  </p>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-6">
                    <ContactInfoItem
                      icon={<Mail className="w-5 h-5 text-blue-300" />}
                      title="Correo Electrónico"
                      value={configuracion.correo_contacto}
                      description="Respuesta en menos de 24 horas"
                    />

                    <ContactInfoItem
                      icon={<Phone className="w-5 h-5 text-blue-300" />}
                      title="Teléfono"
                      value={configuracion.telefono_contacto}
                      description="Lunes a Viernes: 8:00 AM - 6:00 PM"
                    />

                    <ContactInfoItem
                      icon={<MapPin className="w-5 h-5 text-blue-300" />}
                      title="Dirección"
                      value={`${configuracion.direccion_palacio}, ${configuracion.nombre_municipio}, Quintana Roo`}
                    />

                    <ContactInfoItem
                      icon={<Clock className="w-5 h-5 text-blue-300" />}
                      title="Horario de Atención"
                      value={
                        <div className="space-y-1">
                          <p>• Lunes a Viernes: 8:00 AM - 6:00 PM</p>
                          <p>• Sábados: 9:00 AM - 2:00 PM</p>
                          <p>• Domingos y días festivos: Cerrado</p>
                        </div>
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-amber-900/20 to-black/30 border border-amber-800/30">
                <CardContent className="p-6">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                      <AlertCircle className="w-5 h-5 text-amber-300" />
                    </div>
                    <div>
                      <h3 className="font-bold text-amber-200 mb-1">¿Urgente?</h3>
                      <p className="text-amber-100 mb-3">
                        Si necesitas asistencia inmediata con un trámite o pago, te recomendamos llamar directamente a nuestras oficinas.
                      </p>
                      <Button
                        variant="outline"
                        className="text-amber-300 border-amber-500/30 hover:bg-amber-900/20"
                      >
                        <Phone className="w-4 h-4 mr-1" />
                        Llamar ahora
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-black/30 backdrop-blur-sm border border-white/10">
                <CardHeader className="border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="w-6 h-6 text-purple-300" />
                    <h2 className="text-xl font-bold text-white">Preguntas Frecuentes</h2>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <FAQItem
                      question="¿Cuánto tiempo tardan en responder?"
                      answer="Respondemos todos los mensajes en un plazo máximo de 24 horas hábiles, generalmente mucho antes."
                    />
                    <FAQItem
                      question="¿Puedo contactarlos para trámites urgentes?"
                      answer="Para trámites urgentes, te recomendamos llamar directamente a nuestros teléfonos o visitar nuestras oficinas en persona."
                    />
                    <FAQItem
                      question="¿Aceptan solicitudes por este medio?"
                      answer="Este formulario es únicamente para consultas y soporte. Para trámites oficiales, debes usar el portal de trámites o visitar nuestras oficinas."
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-4 text-center text-blue-200/80 text-sm border-t border-white/10">
        <p>© {new Date().getFullYear()} Gobierno Municipal de {configuracion.nombre_municipio || 'San Pedro'}. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}

function ContactInfoItem({ icon, title, value, description }) {
  return (
    <div className="flex gap-4">
      <div className="mt-1 flex-shrink-0">{icon}</div>
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-white mb-0.5">{title}</h4>
        {typeof value === 'string' ? (
          <p className="text-blue-100">{value}</p>
        ) : (
          <div className="text-blue-100">{value}</div>
        )}
        {description && (
          <p className="text-xs text-blue-300/80 mt-1">{description}</p>
        )}
      </div>
    </div>
  );
}

function FAQItem({ question, answer }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-white/10 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-left p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
      >
        <span className="font-medium text-white">{question}</span>
        <ChevronDown
          className={`w-5 h-5 text-blue-300 transition-transform ${
            open ? 'transform rotate-180' : ''
          }`}
        />
      </button>
      {open && (
        <div className="px-4 pb-4 pt-0 text-blue-100">
          {answer}
        </div>
      )}
    </div>
  );
}

function ChevronDown() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function Textarea(props) {
  return (
    <textarea
      {...props}
      className={`w-full px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${props.className || ''}`}
    />
  );
}