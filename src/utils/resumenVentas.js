// Utilidades puras para la pantalla Resumen de ventas (sin imports).

export const CAMPOS_RESUMEN = [
  { campo: 'cantVentas', texto: 'Cant. ventas', tipo: 'cantidad' },
  { campo: 'totalVendido', texto: 'Total vendido', tipo: 'moneda' },
  { campo: 'totalDescuento', texto: 'Total descuento', tipo: 'moneda' },
  { campo: 'totalEfectivo', texto: 'Total efectivo', tipo: 'moneda' },
  { campo: 'totalTransaccion', texto: 'Total transacción', tipo: 'moneda' },
  { campo: 'totalCancelado', texto: 'Total cancelado', tipo: 'moneda' },
  { campo: 'totalSaldo', texto: 'Total saldo', tipo: 'moneda' },
  { campo: 'totalCosto', texto: 'Total costo', tipo: 'moneda' },
  { campo: 'totalGastos', texto: 'Total gastos', tipo: 'moneda' },
  { campo: 'cantGastos', texto: 'Cant. gastos', tipo: 'cantidad' },
  { campo: 'totalPagos', texto: 'Total pagos', tipo: 'moneda' },
  { campo: 'cantPagos', texto: 'Cant. pagos', tipo: 'cantidad' },
]

const resumenPorCampo = Object.fromEntries(CAMPOS_RESUMEN.map((c) => [c.campo, c]))
const r = (campo) => resumenPorCampo[campo]

export const COLUMNAS_TABLA = [
  { campo: 'fechaInicio', texto: 'Fecha inicio', tipo: 'fecha' },
  { campo: 'fechaFin', texto: 'Fecha fin', tipo: 'fecha' },
  { campo: 'corteFechaVenta', texto: 'Corte por fecha de venta', tipo: 'booleano' },
  r('cantVentas'),
  r('totalVendido'),
  r('totalDescuento'),
  r('totalEfectivo'),
  r('totalTransaccion'),
  r('totalCancelado'),
  r('totalSaldo'),
  r('totalCosto'),
  r('totalGastos'),
  r('cantGastos'),
  { campo: 'fechaUltimoGasto', texto: 'Fecha último gasto', tipo: 'fecha' },
  r('totalPagos'),
  r('cantPagos'),
  { campo: 'fechaUltimoPago', texto: 'Fecha último pago', tipo: 'fecha' },
  { campo: 'estado', texto: 'Estado', tipo: 'texto' },
]

const aNumero = (v) => {
  const n = Number(v ?? 0)
  return Number.isFinite(n) ? n : 0
}

export function diasInclusivos(fechaInicio, fechaFin) {
  const aUtc = (f) => {
    const [a, m, d] = String(f).slice(0, 10).split('-').map(Number)
    return Date.UTC(a, m - 1, d)
  }
  return Math.round((aUtc(fechaFin) - aUtc(fechaInicio)) / 86400000) + 1
}

// Suma cada campo de `campos` sobre las filas (null o texto no numerico = 0), a 2 decimales
export function sumarCampos(filas, campos) {
  const res = {}
  for (const { campo } of campos) {
    const total = (filas || []).reduce((acc, f) => acc + aNumero(f && f[campo]), 0)
    res[campo] = Math.round((total + Number.EPSILON) * 100) / 100
  }
  return res
}

export function sumarFilas(filas) {
  return sumarCampos(filas, CAMPOS_RESUMEN)
}

const celdaCsv = (col, valor) => {
  if (valor === null || valor === undefined) return ''
  switch (col.tipo) {
    case 'moneda':
      return aNumero(valor).toFixed(2)
    case 'cantidad':
      return String(Math.trunc(aNumero(valor)))
    case 'booleano':
      return valor === true || valor === 'true' || valor === 1 ? 'SI' : 'NO'
    default:
      return String(valor).replace(/[|\r\n]/g, ' ')
  }
}

// CSV separado por | (decimales con .): primero las activas, luego las anuladas
export function construirCsv(columnas, activas, anuladas) {
  const encabezado = columnas.map((c) => c.campo).join('|')
  const filas = [...(activas || []), ...(anuladas || [])].map((f) =>
    columnas.map((c) => celdaCsv(c, f[c.campo])).join('|')
  )
  return '\uFEFF' + [encabezado, ...filas].join('\r\n') + '\r\n'
}

export function construirCsvResumen(activas, anuladas) {
  return construirCsv(COLUMNAS_TABLA, activas, anuladas)
}
