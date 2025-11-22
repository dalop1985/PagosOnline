// src/utils/auth.js (COMPLETO - Corregido)
let currentUser = null;

export const auth = {
  login(user) {
    currentUser = user;
    localStorage.setItem('user', JSON.stringify(user));
  },

  logout() {
    currentUser = null;
    localStorage.removeItem('user');
  },

  getCurrentUser() {
    if (!currentUser) {
      const saved = localStorage.getItem('user');
      if (saved) {
        try {
          currentUser = JSON.parse(saved);
        } catch (e) {
          console.error('Error parsing user from localStorage:', e);
          localStorage.removeItem('user');
          return null;
        }
      }
    }
    return currentUser;
  },

  isAuthenticated() {
    const user = this.getCurrentUser();
    return !!user && !!user.token;
  },

  isContribuyente() {
    const user = this.getCurrentUser();
    return user && user.role === 'contribuyente';
  },

  isAdmin() {
    const user = this.getCurrentUser();
    return user && user.role === 'admin';
  },

  // 🔥 MÉTODO CRÍTICO - VERIFICA Y REFRESCA SESIÓN
  async refreshUser() {
    try {
      const response = await fetch('/api/auth/me/', {
        credentials: 'include',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          'Content-Type': 'application/json',
        }
      });

      if (response.ok) {
        const userData = await response.json();
        this.login({
          ...userData,
          token: 'session-auth'
        });
        return true;
      } else if (response.status === 401 || response.status === 403) {
        this.logout();
        return false;
      } else {
        return false;
      }
    } catch (error) {
      console.error('Error refreshing user session:', error);
      this.logout();
      return false;
    }
  },

  // 🔐 MÉTODO - VERIFICA SESIÓN ACTUAL
  async verifySession() {
    try {
      const response = await fetch('/api/auth/session/', {
        credentials: 'include',
        method: 'GET'
      });
      return response.ok;
    } catch (error) {
      console.error('Error verifying session:', error);
      return false;
    }
  }
};