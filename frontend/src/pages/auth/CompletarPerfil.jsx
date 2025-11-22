/* src/pages/auth/CompletarPerfil.jsx */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '@/utils/auth';
import { api } from '@/utils/api';
import { User, Mail, CreditCard, FileText, Lock, AlertCircle, CheckCircle, Loader, Phone, MapPin, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function CompletarPerfil() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    direccion: '',
    telefono: '',
    tipo: 'nacional',
    rfc: '',
    curp: '',
    numero_pasaporte: '',
    documento_frente: null,
    documento_reverso: null,
    documento_extra: null
  });
  const [previewImages, setPreviewImages] = useState({
    frente: null,
    reverso: null,
    extra: null
  });
  const [validationErrors, setValidationErrors] = useState({});
  const [tempToken, setTempToken] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = auth.getCurrentUser();
        if (currentUser && auth.isContribuyente()) {
          navigate('/contribuyente/dashboard');
          return;
        }

        // Verificar si hay un token temporal en los parámetros de URL
        const urlParams = new URLSearchParams(window.location.search);
        const tokenFromUrl = urlParams.get('temp_token');

        if (!tokenFromUrl) {
          setError('Token de verificación no encontrado. Por favor verifica tu correo de nuevo.');
          setLoading(false);
          return;
        }

        setTempToken(tokenFromUrl);
        setLoading(false);
      } catch (err) {
        console.error('Error al verificar autenticación:', err);
        setError('Error al verificar tu sesión. Por favor intenta nuevamente.');
        setLoading(false);
      }
    };

    checkAuth();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setValidationErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const handleFileChange = (e, field) => {
    const file = e.target.files[0];
    if (file) {
      // Verificar tamaño del archivo (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setValidationErrors(prev => ({
          ...prev,
          [field]: 'El archivo no debe exceder 5MB'
        }));
        return;
      }

      // Verificar tipo de archivo
      const validTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      if (!validTypes.includes(file.type)) {
        setValidationErrors(prev => ({
          ...prev,
          [field]: 'Formato no válido. Solo se permiten JPG, PNG y PDF'
        }));
        return;
      }

      setFormData(prev => ({ ...prev, [field]: file }));

      // Crear vista previa para imágenes
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviewImages(prev => ({ ...prev, [field.replace('documento_', '')]: reader.result }));
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.full_name.trim()) {
      errors.full_name = 'El nombre completo es obligatorio';
    } else if (formData.full_name.length < 5) {
      errors.full_name = 'El nombre debe tener al menos 5 caracteres';
    }

    if (!formData.direccion.trim()) {
      errors.direccion = 'La dirección es obligatoria';
    } else if (formData.direccion.length < 10) {
      errors.direccion = 'La dirección debe ser más específica';
    }

    if (formData.telefono && !/^\+?[\d\s\-()]{7,15}$/.test(formData.telefono)) {
      errors.telefono = 'Número de teléfono no válido';
    }

    if (formData.tipo === 'nacional') {
      if (!formData.rfc.trim()) {
        errors.rfc = 'El RFC es obligatorio para residentes nacionales';
      } else if (!/^[A-Z]{3,4}\d{6}[A-Z0-9]{2,3}$/.test(formData.rfc)) {
        errors.rfc = 'Formato de RFC inválido';
      }

      if (!formData.curp.trim()) {
        errors.curp = 'La CURP es obligatoria para residentes nacionales';
      } else if (!/^[A-Z]{4}\d{6}[A-Z]{6}[A-Z0-9]\d$/.test(formData.curp)) {
        errors.curp = 'Formato de CURP inválido';
      }
    } else {
      if (!formData.numero_pasaporte.trim()) {
        errors.numero_pasaporte = 'El número de pasaporte es obligatorio para residentes extranjeros';
      } else if (formData.numero_pasaporte.length < 6) {
        errors.numero_pasaporte = 'El número de pasaporte debe tener al menos 6 caracteres';
      }
    }

    if (!formData.documento_frente) {
      errors.documento_frente = 'La identificación (frente) es obligatoria';
    }

    if (!formData.documento_reverso) {
      errors.documento_reverso = 'La identificación (reverso) es obligatoria';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const formDataToSend = new FormData();

      // Agregar datos del formulario
      Object.entries(formData).forEach(([key, value]) => {
        if (value) {
          if (key.startsWith('documento_')) {
            // Manejar archivos
            formDataToSend.append(key, value);
          } else {
            // Manejar texto
            formDataToSend.append(key, value);
          }
        }
      });

      // Agregar token temporal
      formDataToSend.append('temp_token', tempToken);

      const response = await api.post('/auth/complete-registration/', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.message === 'Registro completado') {
        setSuccess(true);

        // Esperar 2 segundos antes de redirigir
        setTimeout(() => {
          // Intentar obtener el usuario actualizado
          const currentUser = auth.getCurrentUser();
          if (currentUser) {
            navigate('/contribuyente/dashboard');
          } else {
            navigate('/login');
          }
        }, 2000);
      } else {
        throw new Error('Respuesta inesperada del servidor');
      }

    } catch (err) {
      console.error('Error al completar registro:', err);

      let errorMessage = 'Error al completar el registro. Por favor intenta nuevamente.';

      if (err.response?.status === 400) {
        errorMessage = err.response.data.error || 'Datos inválidos. Por favor verifica la información.';
      } else if (err.response?.status === 401 || err.response?.status === 403) {
        errorMessage = 'Token de verificación inválido o expirado. Por favor solicita un nuevo código.';
        // Eliminar el token actual
        setTempToken(null);
      } else if (err.response?.status === 413) {
        errorMessage = 'Algunos archivos son demasiado grandes. El tamaño máximo permitido es 5MB por archivo.';
      } else if (err.message?.includes('Network Error')) {
        errorMessage = 'Error de conexión. Por favor verifica tu internet e intenta nuevamente.';
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-blue-200">Verificando tu sesión...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex flex-col items-center justify-center p-4">
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.1'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}></div>

      <Card className="w-full max-w-4xl bg-black/40 backdrop-blur-xl border border-white/10 shadow-2xl">
        <CardHeader className="text-center pb-4 border-b border-white/10">
          <div className="flex justify-center mb-3">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
              <User className="w-6 h-6 text-blue-300" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white">Completar Perfil de Contribuyente</h1>
          <p className="text-blue-200 mt-1">
            Por favor completa tu información para finalizar el registro
          </p>
          <Badge variant="warning" className="mt-2 px-3 py-1 text-xs">
            Este paso es obligatorio para poder realizar trámites
          </Badge>
        </CardHeader>

        <CardContent className="p-6">
          {error && (
            <div className="mb-6 p-4 bg-red-900/20 border border-red-500/30 rounded-lg text-red-200 text-sm">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-900/20 border border-green-500/30 rounded-lg text-green-200 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                <span>¡Registro completado exitosamente!</span>
              </div>
              <p className="mt-1 text-green-100">
                Serás redirigido a tu dashboard en unos momentos...
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Información personal */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="full_name" className="text-blue-200 mb-1">
                    Nombre Completo <span className="text-red-400">*</span>
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-blue-300/60" />
                    </div>
                    <Input
                      id="full_name"
                      name="full_name"
                      value={formData.full_name}
                      onChange={handleChange}
                      placeholder="Juan Pérez González"
                      className={`pl-9 ${validationErrors.full_name ? 'border-red-500/50' : 'border-white/20'}`}
                    />
                  </div>
                  {validationErrors.full_name && (
                    <p className="mt-1 text-xs text-red-300">{validationErrors.full_name}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="direccion" className="text-blue-200 mb-1">
                    Dirección <span className="text-red-400">*</span>
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                      <MapPin className="h-4 w-4 text-blue-300/60" />
                    </div>
                    <Input
                      id="direccion"
                      name="direccion"
                      value={formData.direccion}
                      onChange={handleChange}
                      placeholder="Calle Principal #123, Colonia Centro"
                      className={`pl-9 ${validationErrors.direccion ? 'border-red-500/50' : 'border-white/20'}`}
                    />
                  </div>
                  {validationErrors.direccion && (
                    <p className="mt-1 text-xs text-red-300">{validationErrors.direccion}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="telefono" className="text-blue-200 mb-1">
                    Teléfono de Contacto
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                      <Phone className="h-4 w-4 text-blue-300/60" />
                    </div>
                    <Input
                      id="telefono"
                      name="telefono"
                      value={formData.telefono}
                      onChange={handleChange}
                      placeholder="(984) 123-4567"
                      className={`pl-9 ${validationErrors.telefono ? 'border-red-500/50' : 'border-white/20'}`}
                    />
                  </div>
                  {validationErrors.telefono && (
                    <p className="mt-1 text-xs text-red-300">{validationErrors.telefono}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="tipo" className="text-blue-200 mb-1">
                    Tipo de Contribuyente <span className="text-red-400">*</span>
                  </Label>
                  <select
                    id="tipo"
                    name="tipo"
                    value={formData.tipo}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="nacional">Residente Nacional (México)</option>
                    <option value="extranjero">Residente Extranjero</option>
                  </select>
                </div>
              </div>

              {/* Documentación */}
              <div className="space-y-4">
                {formData.tipo === 'nacional' ? (
                  <>
                    <div>
                      <Label htmlFor="rfc" className="text-blue-200 mb-1">
                        RFC <span className="text-red-400">*</span>
                      </Label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                          <CreditCard className="h-4 w-4 text-blue-300/60" />
                        </div>
                        <Input
                          id="rfc"
                          name="rfc"
                          value={formData.rfc}
                          onChange={handleChange}
                          placeholder="XAXX010101000"
                          className={`pl-9 ${validationErrors.rfc ? 'border-red-500/50' : 'border-white/20'}`}
                          maxLength="13"
                        />
                      </div>
                      {validationErrors.rfc && (
                        <p className="mt-1 text-xs text-red-300">{validationErrors.rfc}</p>
                      )}
                      <p className="mt-1 text-xs text-blue-300/80">
                        Ingresa tu RFC sin homoclave si no la conoces
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="curp" className="text-blue-200 mb-1">
                        CURP <span className="text-red-400">*</span>
                      </Label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                          <FileText className="h-4 w-4 text-blue-300/60" />
                        </div>
                        <Input
                          id="curp"
                          name="curp"
                          value={formData.curp}
                          onChange={handleChange}
                          placeholder="XAXX010101HDFRN09"
                          className={`pl-9 ${validationErrors.curp ? 'border-red-500/50' : 'border-white/20'}`}
                          maxLength="18"
                        />
                      </div>
                      {validationErrors.curp && (
                        <p className="mt-1 text-xs text-red-300">{validationErrors.curp}</p>
                      )}
                    </div>
                  </>
                ) : (
                  <div>
                    <Label htmlFor="numero_pasaporte" className="text-blue-200 mb-1">
                      Número de Pasaporte <span className="text-red-400">*</span>
                    </Label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                        <FileText className="h-4 w-4 text-blue-300/60" />
                      </div>
                      <Input
                        id="numero_pasaporte"
                        name="numero_pasaporte"
                        value={formData.numero_pasaporte}
                        onChange={handleChange}
                        placeholder="P1234567"
                        className={`pl-9 ${validationErrors.numero_pasaporte ? 'border-red-500/50' : 'border-white/20'}`}
                      />
                    </div>
                    {validationErrors.numero_pasaporte && (
                      <p className="mt-1 text-xs text-red-300">{validationErrors.numero_pasaporte}</p>
                    )}
                    <p className="mt-1 text-xs text-blue-300/80">
                      Solo números y letras sin espacios
                    </p>
                  </div>
                )}

                {/* Documentos de identificación */}
                <div className="space-y-3">
                  <h3 className="font-medium text-white">Documentos de Identificación</h3>
                  <p className="text-xs text-blue-200">
                    Sube tus documentos de identificación para verificar tu identidad
                  </p>

                  <div className="grid grid-cols-1 gap-4">
                    <DocumentUploadField
                      label="INE/Identificación (Frente)"
                      name="documento_frente"
                      error={validationErrors.documento_frente}
                      preview={previewImages.frente}
                      onChange={(e) => handleFileChange(e, 'documento_frente')}
                    />

                    <DocumentUploadField
                      label="INE/Identificación (Reverso)"
                      name="documento_reverso"
                      error={validationErrors.documento_reverso}
                      preview={previewImages.reverso}
                      onChange={(e) => handleFileChange(e, 'documento_reverso')}
                    />

                    {formData.tipo === 'extranjero' && (
                      <DocumentUploadField
                        label="Pasaporte o Documento Legal"
                        name="documento_extra"
                        error={validationErrors.documento_extra}
                        preview={previewImages.extra}
                        onChange={(e) => handleFileChange(e, 'documento_extra')}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-blue-900/20 border border-blue-800/30 rounded-lg p-4">
              <h4 className="font-medium text-blue-200 mb-2 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-300" />
                Información Importante
              </h4>
              <ul className="list-disc list-inside text-sm text-blue-100 space-y-1">
                <li>Tu información será verificada por el municipio antes de activar tu cuenta</li>
                <li>Los documentos deben ser legibles y estar en buen estado</li>
                <li>El proceso de verificación puede tomar hasta 24 horas hábiles</li>
                <li>Recibirás un correo de confirmación cuando tu cuenta sea aprobada</li>
              </ul>
            </div>

            <CardFooter className="p-0">
              <Button
                type="submit"
                disabled={loading || success}
                className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg transition-all transform hover:-translate-y-0.5 hover:shadow-lg"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <Loader className="animate-spin w-5 h-5 mr-2" />
                    Procesando...
                  </span>
                ) : success ? (
                  <span className="flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 mr-2 text-green-300" />
                    ¡Registro completado!
                  </span>
                ) : (
                  <span className="flex items-center justify-center">
                    <Lock className="w-5 h-5 mr-2" />
                    Completar Registro
                  </span>
                )}
              </Button>
            </CardFooter>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function DocumentUploadField({ label, name, error, preview, onChange }) {
  return (
    <div>
      <Label htmlFor={name} className="text-blue-200 mb-1 block">
        {label} <span className="text-red-400">*</span>
      </Label>
      <div className="border-2 border-dashed rounded-lg p-4 text-center bg-white/5 hover:bg-white/10 transition">
        <input
          type="file"
          id={name}
          name={name}
          accept="image/jpeg,image/png,application/pdf"
          onChange={onChange}
          className="hidden"
        />
        <label
          htmlFor={name}
          className="cursor-pointer block"
        >
          {preview ? (
            <div className="mb-2">
              <img
                src={preview}
                alt={`Vista previa ${label}`}
                className="mx-auto max-h-32 rounded-lg border border-white/20"
              />
            </div>
          ) : (
            <div className="mb-2">
              <Camera className="w-8 h-8 mx-auto text-blue-300/60" />
            </div>
          )}

          <p className="text-blue-200">
            <span className="font-medium text-blue-300 hover:text-white">Haz clic para subir</span> o arrastra tu archivo
          </p>
          <p className="text-xs text-blue-300/80 mt-1">
            JPG, PNG o PDF (máximo 5MB por archivo)
          </p>
        </label>
      </div>
      {error && (
        <p className="mt-1 text-xs text-red-300 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          {error}
        </p>
      )}
    </div>
  );
}