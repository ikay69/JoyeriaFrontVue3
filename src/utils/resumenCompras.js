// Columnas y utilidades de la pantalla Resumen de compras (/compra/resumencompras).
// La suma, el CSV y el conteo de dias son los mismos de Resumen de ventas.
import { sumarCampos, construirCsv } from './resumenVentas.js'

export { diasInclusivos } from './resumenVentas.js'

export const CAMPOS_RESUMEN_COMPRAS = [
  { campo: 'cantCompras', texto: 'Cant. compras', tipo: 'cantidad' },
  { campo: 'totalComprado', texto: 'Total comprado', tipo: 'moneda' },
  { campo: 'totalDescuento', texto: 'Total descuento', tipo: 'moneda' },
  { campo: 'totalEfectivo', texto: 'Total efectivo', tipo: 'moneda' },
  { campo: 'totalTransaccion', texto: 'Total transacción', tipo: 'moneda' },
  { campo: 'totalCancelado', texto: 'Total cancelado', tipo: 'moneda' },
  { campo: 'totalSaldo', texto: 'Total saldo', tipo: 'moneda' },
  { campo: 'totalGastos', texto: 'Total gastos', tipo: 'moneda' },
  { campo: 'cantGastos', texto: 'Cant. gastos', tipo: 'cantidad' },
  { campo: 'totalCuotas', texto: 'Total cuotas', tipo: 'moneda' },
  { campo: 'cantCuotas', texto: 'Cant. cuotas', tipo: 'cantidad' }
]

const porCampo = Object.fromEntries(CAMPOS_RESUMEN_COMPRAS.map((c) => [c.campo, c]))
const r = (campo) => porCampo[campo]

// En el orden de la respuesta de la API; corteFechaCompra lo agrega la pantalla
export const COLUMNAS_TABLA_COMPRAS = [
  { campo: 'fechaInicio', texto: 'Fecha inicio', tipo: 'fecha' },
  { campo: 'fechaFin', texto: 'Fecha fin', tipo: 'fecha' },
  { campo: 'corteFechaCompra', texto: 'Corte por fecha de compra', tipo: 'booleano' },
  r('cantCompras'),
  r('totalComprado'),
  r('totalDescuento'),
  r('totalEfectivo'),
  r('totalTransaccion'),
  r('totalCancelado'),
  r('totalSaldo'),
  r('totalGastos'),
  r('cantGastos'),
  { campo: 'fechaUltimoGasto', texto: 'Fecha último gasto', tipo: 'fecha' },
  r('totalCuotas'),
  r('cantCuotas'),
  { campo: 'fechaUltimaCuota', texto: 'Fecha última cuota', tipo: 'fecha' },
  { campo: 'estado', texto: 'Estado', tipo: 'texto' }
]

export function sumarFilasCompras(filas) {
  return sumarCampos(filas, CAMPOS_RESUMEN_COMPRAS)
}

export function construirCsvResumenCompras(activas, anuladas) {
  return construirCsv(COLUMNAS_TABLA_COMPRAS, activas, anuladas)
}
