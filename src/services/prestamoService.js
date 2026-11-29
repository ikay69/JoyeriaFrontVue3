import http from '@/services/http'

// Prestamos de mercancia con talleres (api-prestamos.txt). Fase 1: crear, listar y ficha.
// Todavia no hay editar, devolver, cobrar ni anular. ADMINISTRADOR y VENDEDOR.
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
  }
}
