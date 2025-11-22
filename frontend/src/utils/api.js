// src/utils/api.js (COMPLETO - Corregido)
const API_BASE = '/api';

// Estado interno para conexión
let isOnlineState = typeof navigator !== 'undefined' ? navigator.onLine : true;
let connectionChangeListeners = [];

// Función para inicializar listeners de conexión
function initializeConnectionListeners() {
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('online', () => {
      isOnlineState = true;
      connectionChangeListeners.forEach(callback => callback(true));
    });

    window.addEventListener('offline', () => {
      isOnlineState = false;
      connectionChangeListeners.forEach(callback => callback(false));
    });
  }
}

// Inicializar listeners al cargar el módulo
initializeConnectionListeners();

// Función para obtener headers con CSRF
async function getCSRFToken() {
  try {
    const response = await fetch('/api/auth/csrf/', {
      credentials: 'include'
    });
    if (response.ok) {
      try {
        const data = await response.json();
        if (data.csrf_token) return data.csrf_token;
      } catch (_) {}
      if (typeof document !== 'undefined') {
        const match = document.cookie.split('; ').find(row => row.startsWith('csrftoken='));
        if (match) return match.split('=')[1];
      }
    }
  } catch (error) {
    console.warn('Could not fetch CSRF token:', error);
  }
  return null;
}

export const api = {
  // Función para obtener headers con CSRF
  async getHeaders() {
    const csrfToken = await getCSRFToken();
    const headers = {
      'Content-Type': 'application/json',
    };
    if (csrfToken) {
      headers['X-CSRFToken'] = csrfToken;
    }
    return headers;
  },

  post: async (url, data, options = {}) => {
    if (!options.ignoreNetworkErrors && !isOnlineState) {
      const error = new Error('No hay conexión a internet');
      error.isNetworkError = true;
      throw error;
    }

    const baseHeaders = await api.getHeaders();
    const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
    const headers = { ...baseHeaders, ...(options.headers || {}) };
    if (isFormData) {
      // No establecer Content-Type para FormData; el navegador lo define con boundary
      delete headers['Content-Type'];
    }
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: isFormData ? data : JSON.stringify(data)
    });
    return handleResponse(res);
  },

  put: async (url, data, options = {}) => {
    if (!options.ignoreNetworkErrors && !isOnlineState) {
      const error = new Error('No hay conexión a internet');
      error.isNetworkError = true;
      throw error;
    }

    const baseHeaders = await api.getHeaders();
    const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
    const headers = { ...baseHeaders, ...(options.headers || {}) };
    if (isFormData) {
      delete headers['Content-Type'];
    }
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'PUT',
      headers,
      credentials: 'include',
      body: isFormData ? data : JSON.stringify(data)
    });
    return handleResponse(res);
  },

  get: async (url, options = {}) => {
    if (!options.ignoreNetworkErrors && !isOnlineState) {
      const error = new Error('No hay conexión a internet');
      error.isNetworkError = true;
      throw error;
    }

    const res = await fetch(`${API_BASE}${url}`, {
      credentials: 'include',
      headers: {
        'X-Requested-With': 'XMLHttpRequest'
      }
    });
    return handleResponse(res);
  },

  delete: async (url, options = {}) => {
    if (!options.ignoreNetworkErrors && !isOnlineState) {
      const error = new Error('No hay conexión a internet');
      error.isNetworkError = true;
      throw error;
    }

    const headers = { ...(await api.getHeaders()), ...(options.headers || {}) };
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'DELETE',
      headers,
      credentials: 'include'
    });
    return handleResponse(res);
  },

  logError: (error, context = {}) => {
    console.error('API Error:', error, 'Context:', context);

    // Enviar error al backend si es posible
    if (error.message) {
      fetch(`${API_BASE}/logs/error/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          error: error.message,
          stack: error.stack,
          context,
          timestamp: new Date().toISOString()
        })
      }).catch(() => {
        // Si falla, no hacer nada para evitar bucles de error
      });
    }
    return true;
  },

  isOnline: () => isOnlineState,

  onConnectionChange: (callback) => {
    if (typeof callback === 'function') {
      connectionChangeListeners.push(callback);
      return () => {
        connectionChangeListeners = connectionChangeListeners.filter(listener => listener !== callback);
      };
    }
    return () => {};
  }
};

// No se exporta connection como un objeto vacío
// export const connection = { isOnline: () => true, onConnectionChange: () => {} };

async function handleResponse(response) {
  // Si es una redirección a login (problema de autenticación)
  if (response.redirected && response.url.includes('/login')) {
    window.location.href = '/login';
    return;
  }

  if (!response.ok) {
    const contentType = response.headers.get('content-type');
    let errorData = null;

    if (contentType && contentType.includes('application/json')) {
      try {
        errorData = await response.json();
      } catch (e) {
        console.error('Error parsing error response:', e);
      }
    } else {
      const text = await response.text();
      errorData = { error: text, status: response.status };
    }

    const error = new Error(errorData?.error || `Error ${response.status}: ${response.statusText}`);
    error.response = { status: response.status,  errorData };
    error.isAuthError = response.status === 401 || response.status === 403;
    error.isNetworkError = response.status === 0 || response.status === 502 || response.status === 503;
    error.isDbError = response.status === 503;

    throw error;
  }

  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    try {
      return await response.json();
    } catch (e) {
      console.error('Error parsing JSON response:', e);
      return null;
    }
  }
  return response;
}