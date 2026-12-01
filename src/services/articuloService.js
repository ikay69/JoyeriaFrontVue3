import http from '@/services/http'

export default {
  getAll(payload) {
    // payload: { idEmpresa, campoOrdenar, orden, pagina, textoFiltro }
    return http.post('/articulo/getallarticulo', payload)
  },
  create(payload) {
    // Propiedades: [{ idPropiedad, idUnidadMedida (nullable), Valor }]
    // payload: { idEmpresa, idProducto, Nombre, Descripcion, PrecioVentaUnitario, Vender, Propiedades }
    return http.post('/articulo/newarticulo', payload)
  },
  getById(payload) {
    // payload: { idEmpresa, idArticulo }
    return http.post('/articulo/getidarticulo', payload)
  },
  update(payload) {
    // Ruta NO confirmada en el documento — verificar con tu hermano
    // Propiedades: [{ idPropiedad, idUnidadMedida (nullable), Valor }]
    // payload: { idEmpresa, idArticulo, idProducto, Nombre, Descripcion, PrecioVentaUnitario, Vender, Estado, Propiedades }
    return http.put('/articulo/updatearticulo', payload)
  },

  getActivas(payload) {
    // payload: { idEmpresa, campoOrdenar, orden, pagina, textoFiltro }
    // campoOrdenar -> 1:Nombre, 2:SKU, 3:Descripcion, 4:FechaCreacion
    // orden -> 'ASC' | 'DESC'
    // Usado por ArticulosSeleccionar.vue (ventana flotante para elegir un articulo)

    return http.post('/articulo/getactivasarticulo', payload)
  },

  getParaVenta(payload){
    //payload: {idEmpresa,idBodega,campoOrdenar,orden,pagina,textoFiltro}
     return http.post('/articulo/getvendiblesarticulo', payload)
  },

  getParaProduccion(payload) {
    // payload: { idEmpresa, idBodega, bolsa, idTercero, campoOrdenar, orden, pagina, textoFiltro }
    // idBodega: null/0 = todas las activas. bolsa: null/'' = DISPONIBLE, RESERVADO y RECIBIDO_DE_TALLER.
    // idTercero: null/0 = todos (se ignora con bolsa DISPONIBLE).
    // campoOrdenar -> 1:Nombre, 2:SKU, 4:FechaCreacion (el 3 lo rechaza esta ruta)
    // Respuesta: UNA FILA POR BOLSA { artId, artSKU, artNombre, ..., artCostoUnitario (cadena o null),
    //   artCantidadDisponible, artBodegaId, artBodegaNombre, artBolsa, artPropietarioId, artPropietarioNombre }
    // Usado por ArticulosProduccion.vue (consumos de la orden de produccion)
    return http.post('/articulo/getproduccionarticulo', payload)
  },

  getParaPrestar(payload) {
    // payload: { idEmpresa, idBodega, campoOrdenar, orden, pagina, textoFiltro }
    // idBodega: null/0 = todas las activas. campoOrdenar -> 1:Nombre, 2:SKU, 4:FechaCreacion (el 3 NO)
    // Respuesta: la misma de /getproduccionarticulo, una fila por bodega, artBolsa siempre DISPONIBLE,
    //   sin propietario. artCostoUnitario null = bolsa sin costo (el prestamo se rechazaria).
    // ADMINISTRADOR y VENDEDOR. Usado por ArticulosPrestar.vue (prestamo PRESTADO)
    return http.post('/articulo/getprestararticulo', payload)
  }
}
