/* src/lib/utils.js */
import clsx from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(...inputs))
}

// Función para formatear números como moneda
export function formatCurrency(amount) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

// Función para formatear fechas
export function formatDate(date, options = {}) {
  const defaultOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'America/Mexico_City'
  }
  
  const mergedOptions = { ...defaultOptions, ...options }
  return new Date(date).toLocaleDateString('es-MX', mergedOptions)
}

// Función para formatear periodos (trimestres)
export function formatPeriod(period) {
  const periodMap = {
    'ENERO-FEBRERO-MARZO': '1er Trimestre',
    'ABRIL-MAYO-JUNIO': '2do Trimestre',
    'JULIO-AGOSTO-SEPTIEMBRE': '3er Trimestre',
    'OCTUBRE-NOVIEMBRE-DICIEMBRE': '4to Trimestre'
  }
  return periodMap[period] || period
}

// Función para generar colores basados en strings
export function stringToColor(str) {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  
  const r = (hash & 0xFF0000) >> 16
  const g = (hash & 0x00FF00) >> 8
  const b = hash & 0x0000FF
  
  return `rgb(${r}, ${g}, ${b})`
}

// Función para validar RFC
export function validateRFC(rfc) {
  const rfcPattern = /^[A-Z]{3,4}\d{6}[A-Z0-9]{2,3}$/
  return rfcPattern.test(rfc)
}

// Función para validar CURP
export function validateCURP(curp) {
  const curpPattern = /^[A-Z]{4}\d{6}[A-Z]{6}[A-Z0-9]\d$/
  return curpPattern.test(curp)
}

// Función para generar IDs únicos
export function generateUID() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// Función para copiar al portapapeles
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (err) {
    console.error('Error al copiar al portapapeles:', err)
    return false
  }
}

// Función para formatear teléfono
export function formatPhone(phone) {
  if (!phone) return ''
  const cleaned = ('' + phone).replace(/\D/g, '')
  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/)
  if (match) {
    return `(${match[1]}) ${match[2]}-${match[3]}`
  }
  return phone
}