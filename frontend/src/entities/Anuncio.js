// src/entities/Anuncio.js
export class Anuncio {
  constructor(data = {}) {
    this.id = data.id || null;
    this.titulo = data.titulo || '';
    this.contenido = data.contenido || '';
    this.categoria = data.categoria || 'general';
    this.estado = data.estado || 'activo';
    this.destacado = data.destacado || false;
    this.prioridad = data.prioridad || 1;
    this.fecha_publicacion = data.fecha_publicacion || new Date().toISOString();
    this.fecha_vencimiento = data.fecha_vencimiento || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    this.fecha_creacion = data.fecha_creacion || new Date().toISOString();
    this.fecha_actualizacion = data.fecha_actualizacion || new Date().toISOString();
    this.imagen = data.imagen || null;
    this.url_enlace = data.url_enlace || null;
    this.autor = data.autor || null;
    this.tags = data.tags || '';
  }

  get tagsArray() {
    return this.tags ? this.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [];
  }

  set tagsArray(tags) {
    this.tags = tags.join(', ');
  }

  isExpired() {
    const now = new Date();
    const expirationDate = new Date(this.fecha_vencimiento);
    return now > expirationDate;
  }

  isActive() {
    return this.estado === 'activo' && !this.isExpired();
  }

  isImportant() {
    return this.destacado || this.prioridad > 3;
  }

  getFormattedDate() {
    const date = new Date(this.fecha_publicacion);
    return date.toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getBadgeVariant() {
    switch(this.categoria) {
      case 'alertas':
        return 'destructive';
      case 'novedades':
        return 'success';
      case 'eventos':
        return 'warning';
      default:
        return 'secondary';
    }
  }

  getBadgeText() {
    const categoryMap = {
      'general': 'General',
      'servicios': 'Servicios',
      'impuestos': 'Impuestos',
      'eventos': 'Eventos',
      'alertas': 'Alertas',
      'novedades': 'Novedades'
    };
    return categoryMap[this.categoria] || this.categoria;
  }

  static fromAPI(data) {
    return new Anuncio({
      id: data.id,
      titulo: data.titulo,
      contenido: data.contenido,
      categoria: data.categoria,
      estado: data.estado,
      destacado: data.destacado,
      prioridad: data.prioridad,
      fecha_publicacion: data.fecha_publicacion,
      fecha_vencimiento: data.fecha_vencimiento,
      fecha_creacion: data.fecha_creacion,
      fecha_actualizacion: data.fecha_actualizacion,
      imagen: data.imagen,
      url_enlace: data.url_enlace,
      autor: data.autor,
      tags: data.tags
    });
  }

  toAPI() {
    return {
      titulo: this.titulo,
      contenido: this.contenido,
      categoria: this.categoria,
      estado: this.estado,
      destacado: this.destacado,
      prioridad: this.prioridad,
      fecha_publicacion: this.fecha_publicacion,
      fecha_vencimiento: this.fecha_vencimiento,
      imagen: this.imagen,
      url_enlace: this.url_enlace,
      autor: this.autor,
      tags: this.tags
    };
  }
}