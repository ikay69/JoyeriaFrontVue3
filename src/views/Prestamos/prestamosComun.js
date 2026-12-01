// Textos, colores y formatos compartidos por las pantallas de Prestamos.
import Swal from 'sweetalert2'
import prestamoService from '@/services/prestamoService'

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

// /updateprestamo reemplaza ValorPrestamo, FechaCompromiso y Observaciones: se parte de los
// valores actuales del prestamo y se pisan solo los que cambian.
export function payloadActualizar(idEmpresa, prestamo, cambios = {}) {
  return {
    idEmpresa: Number(idEmpresa),
    idPrestamo: Number(prestamo.presId),
    Estado: prestamo.presEstado,
    ValorPrestamo: prestamo.presValorPrestamo == null ? null : Number(prestamo.presValorPrestamo),
    FechaCompromiso: prestamo.presFechaCompromiso ? String(prestamo.presFechaCompromiso).slice(0, 10) : null,
    Observaciones: prestamo.presObservaciones || null,
    ...cambios
  }
}

// Anular = /updateprestamo con Estado ANULADO, conservando los demas valores.
// Pide confirmacion; devuelve la fila pres* actualizada, o null si se cancelo o fallo.
export async function anularPrestamo(idEmpresa, prestamo) {
  const { isConfirmed } = await Swal.fire({
    title: `¿Anular el préstamo N.º ${prestamo.presId}?`,
    text: 'No se devuelve la mercancía ni se revierte la caja: solo cambia el estado.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, anular',
    cancelButtonText: 'Cancelar'
  })
  if (!isConfirmed) return null
  try {
    const { data } = await prestamoService.update(payloadActualizar(idEmpresa, prestamo, { Estado: 'ANULADO' }))
    Swal.fire('Éxito', 'Préstamo anulado', 'success')
    return data?.data || { ...prestamo, presEstado: 'ANULADO' }
  } catch (error) {
    const mensaje = error.response?.status >= 500
      ? 'Error al actualizar el préstamo'
      : mensajeError(error, 'No se pudo anular el préstamo')
    Swal.fire('Error', mensaje, 'error')
    return null
  }
}

// Errores del backend: {msg} o {errors:[{msg}]} (express-validator); los 500 pueden traer texto.
export function mensajeError(error, porDefecto) {
  const respuesta = error?.response?.data
  return respuesta?.msg || respuesta?.errors?.[0]?.msg || porDefecto
}
