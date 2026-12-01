import http from '@/services/http'

// Prestamos de mercancia con talleres (api-prestamos.txt): crear, listar, ficha y editar/anular.
// Todavia no hay devolver ni cobrar. ADMINISTRADOR y VENDEDOR.
// *** Montos y cantidades de las filas llegan como CADENA: convertir con Number(). ***
export default {
  getAll(payload) {
    // payload: { idEmpresa, campoOrdenar (1 creacion, 2 taller, 3 articulo, 4 fecha compromiso),
    //   orden, pagina, fechaInicio, fechaFin (obligatorias, maximo 94 dias), estadoFiltro,
    //   tipoFiltro, idTercero (0 todos), idVendedor (0 todos, -1 sin vendedor), textoObservacion }
    // Responde { cantData, sumas: { valorPrestamo, valorPagado } (numeros), data }
    return http.post('/prestamo/getallprestamo', payload)
  },

  getById(payload) {
    // payload: { idEmpresa, idPrestamo }
    // Responde { data: { pres*..., movimientos: [mov*], movimientosCaja: [movcaj*] } }
    return http.post('/prestamo/getidprestamo', payload)
  },

  create(payload) {
    // payload: { idEmpresa, Tipo (PRESTADO|RECIBIDO), idTercero, idBodega, idArticulo | ArticuloNuevo
    //   (solo RECIBIDO), Cantidad, CostoUnitario (solo RECIBIDO, obligatorio), idVendedor,
    //   ValorPrestamo, FechaCompromiso, Observaciones }
    // Responde { data: { pres*... } } sin msg.
    return http.post('/prestamo/newprestamo', payload)
  },

  update(payload) {
    // PUT. payload: { idEmpresa, idPrestamo, Estado (VIGENTE|VENCIDO|FINALIZADO|ANULADO),
    //   ValorPrestamo, FechaCompromiso, Observaciones }
    // *** REEMPLAZA los tres opcionales: lo que no se manda se borra. Reenviar los actuales. ***
    // Anular = Estado ANULADO; NO revierte inventario ni caja.
    // Responde { data: { pres*... } } (sin movimientos/caja/gastos).
    return http.put('/prestamo/updateprestamo', payload)
  },

  actualizarVencidos(payload) {
    // payload: { idEmpresa }. Pasa a VENCIDO los VIGENTE con FechaCompromiso anterior a hoy.
    // Idempotente. Responde { data: { cantVencidos } }
    return http.post('/prestamo/actualizarvencidos', payload)
  },

  exportarCsv(payload) {
    // SOLO ADMINISTRADOR. payload: { idEmpresa, fechaInicio, fechaFin (obligatorias, maximo 94 dias,
    //   sobre la fecha de creacion), estadoFiltro, tipoFiltro (null/'TODOS' = todos) }
    // Responde un archivo CSV (blob); los errores llegan como JSON dentro del blob.
    return http.post('/prestamo/exportarprestamoscsv', payload, { responseType: 'blob' })
  }
}
