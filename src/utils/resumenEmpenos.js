// Columnas y utilidades de la pantalla Resumen de empeños (/empeno/resumenempenos).
// La suma, el CSV y el conteo de dias son los mismos de Resumen de ventas.
import { sumarCampos, construirCsv } from './resumenVentas.js'

export { diasInclusivos } from './resumenVentas.js'

// En el orden de la respuesta de la API
export const CAMPOS_RESUMEN_EMPENOS = [
  { campo: 'cantEmpenos', texto: 'Cant. empeños', tipo: 'cantidad' },
  { campo: 'cantActivos', texto: 'Cant. activos', tipo: 'cantidad' },
  { campo: 'cantEnMora', texto: 'Cant. en mora', tipo: 'cantidad' },
  { campo: 'cantFinalizados', texto: 'Cant. finalizados', tipo: 'cantidad' },
  { campo: 'cantRefinanciados', texto: 'Cant. refinanciados', tipo: 'cantidad' },
  { campo: 'cantAdjudicados', texto: 'Cant. adjudicados', tipo: 'cantidad' },
  { campo: 'totalPrestado', texto: 'Total prestado', tipo: 'moneda' },
  { campo: 'prestadoEfectivo', texto: 'Prestado efectivo', tipo: 'moneda' },
  { campo: 'prestadoTransaccion', texto: 'Prestado transacción', tipo: 'moneda' },
  { campo: 'totalSaldoCapital', texto: 'Total saldo capital', tipo: 'moneda' },
  { campo: 'totalPagos', texto: 'Total pagos', tipo: 'moneda' },
  { campo: 'cantPagos', texto: 'Cant. pagos', tipo: 'cantidad' },
  { campo: 'totalInteres', texto: 'Total interés', tipo: 'moneda' },
  { campo: 'totalCapital', texto: 'Total capital', tipo: 'moneda' },
  { campo: 'pagosEfectivo', texto: 'Pagos efectivo', tipo: 'moneda' },
  { campo: 'pagosTransaccion', texto: 'Pagos transacción', tipo: 'moneda' },
  { campo: 'totalAdjudicado', texto: 'Total adjudicado', tipo: 'moneda' },
  { campo: 'totalEfectivoEntregado', texto: 'Total efectivo entregado', tipo: 'moneda' },
  { campo: 'totalDevuelto', texto: 'Total devuelto', tipo: 'moneda' },
  { campo: 'devueltoEfectivo', texto: 'Devuelto efectivo', tipo: 'moneda' },
  { campo: 'devueltoTransaccion', texto: 'Devuelto transacción', tipo: 'moneda' },
  { campo: 'cantDevoluciones', texto: 'Cant. devoluciones', tipo: 'cantidad' }
]

// fechaUltimoPago llega aaaa-mm-dd (sin hora) y va despues de pagosTransaccion, como en la API
const indiceFecha = CAMPOS_RESUMEN_EMPENOS.findIndex((c) => c.campo === 'pagosTransaccion') + 1

// En el orden de la respuesta de la API; corteFechaEmpeno lo agrega la pantalla
export const COLUMNAS_TABLA_EMPENOS = [
  { campo: 'fechaInicio', texto: 'Fecha inicio', tipo: 'fecha' },
  { campo: 'fechaFin', texto: 'Fecha fin', tipo: 'fecha' },
  { campo: 'corteFechaEmpeno', texto: 'Corte por fecha de empeño', tipo: 'booleano' },
  ...CAMPOS_RESUMEN_EMPENOS.slice(0, indiceFecha),
  { campo: 'fechaUltimoPago', texto: 'Fecha último pago', tipo: 'fecha' },
  ...CAMPOS_RESUMEN_EMPENOS.slice(indiceFecha),
  { campo: 'estado', texto: 'Estado', tipo: 'texto' }
]

export function sumarFilasEmpenos(filas) {
  return sumarCampos(filas, CAMPOS_RESUMEN_EMPENOS)
}

export function construirCsvResumenEmpenos(activos, anulados) {
  return construirCsv(COLUMNAS_TABLA_EMPENOS, activos, anulados)
}
