/* src/components/tramites/BusquedaTramiteForm.jsx */
import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, X, AlertCircle, Loader } from 'lucide-react';
import { api } from '@/utils/api';
import { auth } from '@/utils/auth';

export default function BusquedaTramiteForm({ onResultado }) {
  const [claveBusqueda, setClaveBusqueda] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tipoBusqueda, setTipoBusqueda] = useState('predial'); // 'predial' o 'licencia'
  const [resultados, setResultados] = useState([]);
  const [autocompleteVisible, setAutocompleteVisible] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const unsubscribe = api.onConnectionChange((status) => {
      setIsOnline(status);
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!claveBusqueda.trim()) {
      setError('Por favor ingresa una clave catastral o número de licencia');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let response;
      if (tipoBusqueda === 'predial') {
        response = await api.get(`/adeudos/buscar/predial/${claveBusqueda.trim()}/`);
      } else {
        response = await api.get(`/adeudos/buscar/licencia/${claveBusqueda.trim()}/`);
      }

      onResultado({
        tipo: tipoBusqueda,
        datos: response
      });
    } catch (err) {
      console.error('Error al buscar adeudo:', err);

      let errorMessage = 'Error al buscar el adeudo. Verifica la clave o número de licencia.';

      if (err.isAuthError || err.response?.status === 401 || err.response?.status === 403) {
        errorMessage = 'Sesión expirada. Por favor, inicia sesión nuevamente.';
        auth.logout();
        window.location.href = '/login';
      } else if (err.response?.status === 404) {
        errorMessage = tipoBusqueda === 'predial'
          ? 'Clave catastral no encontrada. Verifica el número ingresado.'
          : 'Número de licencia no encontrado. Verifica el número ingresado.';
      } else if (err.isNetworkError || err.response?.status === 503) {
        errorMessage = 'No se pudo conectar con el servidor. Verifica tu conexión a internet.';
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  const handleLimpiar = () => {
    setClaveBusqueda('');
    setError(null);
    setResultados([]);
    setAutocompleteVisible(false);
  };

  const handleSeleccionarResultado = (resultado) => {
    setClaveBusqueda(resultado.clave_catastral || resultado.numero_licencia);
    setAutocompleteVisible(false);
    onResultado({
      tipo: tipoBusqueda,
      datos: resultado
    });
  };

  useEffect(() => {
    if (!claveBusqueda.trim()) {
      setResultados([]);
      setAutocompleteVisible(false);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      try {
        let response;
        if (tipoBusqueda === 'predial') {
          response = await api.get(`/adeudos/buscar/?clave_catastral=${claveBusqueda.trim()}`);
        } else {
          response = await api.get(`/adeudos/buscar/?numero_licencia=${claveBusqueda.trim()}`);
        }

        if (response.predial || response.licencia) {
          const datos = response.predial || response.licencia;
          setResultados(Array.isArray(datos) ? datos : [datos]);
          setAutocompleteVisible(true);
        }
      } catch (err) {
        console.error('Error al buscar resultados:', err);
        setResultados([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [claveBusqueda, tipoBusqueda]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-blue-300" />
            </div>
            <Input
              type="text"
              value={claveBusqueda}
              onChange={(e) => setClaveBusqueda(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={tipoBusqueda === 'predial' ?
                'Ingresa tu clave catastral (ej: 90201200891401010)' :
                'Ingresa el número de licencia (ej: LIC20240001)'}
              className="pl-10 pr-10 focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
            {claveBusqueda && (
              <button
                onClick={handleLimpiar}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-blue-300 hover:text-white"
                aria-label="Limpiar búsqueda"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Autocomplete */}
          {autocompleteVisible && resultados.length > 0 && (
            <div className="absolute z-50 w-full mt-1 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 max-h-60 overflow-y-auto">
              {resultados.map((resultado, index) => (
                <button
                  key={index}
                  onClick={() => handleSeleccionarResultado(resultado)}
                  className="w-full text-left px-4 py-2 hover:bg-white/20 transition-colors"
                >
                  <div className="font-medium text-white">
                    {tipoBusqueda === 'predial' ? resultado.clave_catastral : resultado.numero_licencia}
                  </div>
                  <div className="text-sm text-blue-200">
                    {tipoBusqueda === 'predial' ?
                      resultado.nombre_contribuyente :
                      resultado.nombre_razon_social}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <select
            value={tipoBusqueda}
            onChange={(e) => {
              setTipoBusqueda(e.target.value);
              handleLimpiar();
            }}
            className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="predial">Impuesto Predial</option>
            <option value="licencia">Licencia de Funcionamiento</option>
          </select>
          <Button
            onClick={handleSubmit}
            disabled={loading || !claveBusqueda.trim() || !isOnline}
            className="px-4"
          >
            {loading ? (
              <span className="flex items-center gap-1">
                <Loader className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" />
                Buscando...
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <Search className="w-4 h-4" />
                Buscar
              </span>
            )}
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-200 text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <p>{error}</p>
          </div>
        </div>
      )}

      <div className="text-xs text-blue-200 mt-2">
        <p>
          <strong>Nota:</strong> Si no conoces tu clave catastral, puedes{' '}
          <a href="#" className="text-blue-300 hover:underline">
            consultarla aquí
          </a>{' '}
          o llamar al (984) 871-0000 para obtener ayuda.
        </p>
      </div>
    </div>
  );
}