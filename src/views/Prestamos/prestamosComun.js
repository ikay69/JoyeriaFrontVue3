// Textos, colores y formatos compartidos por las pantallas de Prestamos.

export const TIPOS_PRESTAMO = [
  { valor: 'PRESTADO', texto: 'Prestado al taller', color: 'deep-orange' },
  { valor: 'RECIBIDO', texto: 'Recibido del taller', color: 'indigo' }
]

export const ESTADOS_PRESTAMO = [
  { valor: 'VIGENTE', texto: 'Vigente', color: 'success' },
  { valor: 'VENCIDO', texto: 'Vencido', color: 'warning' },
  { valor: 'FINALIZADO', texto: 'Finalizado', color: 'info' },
  { valor: 'ANULADO', texto: 'Anulado', color: 'error' }
]

export const infoTipo = (valor) =>
  TIPOS_PRESTAMO.find((tipo) => tipo.valor === valor) || { valor, texto: valor || '-', color: 'grey' }

export const infoEstado = (valor) =>
  ESTADOS_PRESTAMO.find((estado) => estado.valor === valor) || { valor, texto: valor || '-', color: 'grey' }

export function formatearMoneda(valor) {
  if (valor === null || valor === undefined || valor === '') return '-'
  const numero = Number(valor)
  if (!Number.isFinite(numero)) return String(valor)
  return `$ ${numero.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function formatearCantidad(valor) {
  if (valor === null || valor === undefined || valor === '') return '-'
  const numero = Number(valor)
  if (!Number.isFinite(numero)) return String(valor)
  return numero.toLocaleString('es-CO', { maximumFractionDigits: 4 })
}

// 'aaaa-mm-dd' se corta como cadena (new Date() la correria un dia)
export function formatearFechaCorta(valor) {
  const partes = String(valor || '').slice(0, 10).split('-')
  if (partes.length !== 3 || !partes[0]) return '-'
  return `${partes[2]}/${partes[1]}/${partes[0]}`
}

export function formatearFechaHora(valor) {
  if (!valor) return '-'
  const fecha = new Date(valor)
  if (Number.isNaN(fecha.getTime())) return String(valor)
  return fecha.toLocaleString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function aFechaIso(fecha) {
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

// Errores del backend: {msg} o {errors:[{msg}]} (express-validator); los 500 pueden traer texto.
export function mensajeError(error, porDefecto) {
  const respuesta = error?.response?.data
  return respuesta?.msg || respuesta?.errors?.[0]?.msg || porDefecto
}
