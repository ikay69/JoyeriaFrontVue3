import { createRouter, createWebHistory } from 'vue-router'
import Swal from 'sweetalert2'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login/Login.vue'),
    meta: { public: true }
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: { name: 'Inicio' },
    children: [
      { path: 'inicio', name: 'Inicio', component: () => import('@/views/Inicio/Inicio.vue') },


      // BODEGAS
      {
        name: 'Bodegas',
        path: 'inventario/bodegas',
        component: () => import('@/views/Inventario/Bodegas/BodegasList.vue')
      },
      {
        name: 'BodegasNueva', 
        path: 'inventario/bodegas/nueva',
        component: () => import('@/views/Inventario/Bodegas/BodegasForm.vue')
      },
      {
        name: 'BodegasEditar', 
        path: 'inventario/bodegas/:EmpId/:BodId/editar',
        component: () => import('@/views/Inventario/Bodegas/BodegasForm.vue'),
        props: true
      },
      
      // Inventario
      {
        name: 'CategoriaList', 
        path: 'inventario/categorias',
        component: () => import('@/views/Inventario/Categorias/CategoriaList.vue')
      },
      {
        name: 'CategoriaNueva',
        path: 'inventario/categorias/nueva',
        component: () => import('@/views/Inventario/Categorias/CategoriaForm.vue')
      },
      {
        name: 'CategoriaEditar', 
        path: 'inventario/categorias/:EmpId/:CatId/editar',
        component: () => import('@/views/Inventario/Categorias/CategoriaForm.vue'),
        props: true
      },
      // UNIDAEDS MEDIDAS
      {
        path: 'inventario/unidades-medida',
        name: 'UnidadesMedida',
        component: () => import('@/views/Inventario/UnidadesMedida/UnidadesMedidaList.vue')
      },
      {
        path: 'inventario/unidades-medida/nueva',
        name: 'UnidadesMedidaNueva',
        component: () => import('@/views/Inventario/UnidadesMedida/UnidadesMedidaForm.vue')
      },
      {
        path: 'inventario/unidades-medida/:EmpId/:UniMedId/editar',
        name: 'UnidadesMedidaEditar',
        component: () => import('@/views/Inventario/UnidadesMedida/UnidadesMedidaForm.vue'),
        props: true
      },
            // PROPIEDAES
      {
        path: 'inventario/propiedades',
        name: 'Propiedades',
        component: () => import('@/views/Inventario/Propiedades/PropiedadesList.vue')
      },
      {
        path: 'inventario/propiedades/nueva',
        name: 'PropiedadesNueva',
        component: () => import('@/views/Inventario/Propiedades/PropiedadesForm.vue')
      },
      {
        path: 'inventario/propiedades/:EmpId/:PropId/editar',
        name: 'PropiedadesEditar',
        component: () => import('@/views/Inventario/Propiedades/PropiedadesForm.vue'),
        props: true
      },

      
      // TIPO DE PRODUCTO
      {
        path: 'inventario/tipo-productos',
        name: 'TipoProductos',
        component: () => import('@/views/Inventario/TipoProductos/TipoProductosList.vue')
      },
      {
        path: 'inventario/tipo-productos/nuevo',
        name: 'TipoProductosNuevo',
        component: () => import('@/views/Inventario/TipoProductos/TipoProductosFrom.vue')
      },
      {
        path: 'inventario/tipo-productos/:EmpId/:TipProId/editar',
        name: 'TipoProductosEditar',
        component: () => import('@/views/Inventario/TipoProductos/TipoProductosFrom.vue'),
        props: true
      },

      // PRODUCTO ANTERIOR 

      // PRODUCTO
      {
        path: 'inventario/productos',
        name: 'Productos',
        component: () => import('@/views/Inventario/Productos/ProductosList.vue')
      },
      {
        path: 'inventario/productos/nuevo',
        name: 'ProductosNuevo',
        component: () => import('@/views/Inventario/Productos/ProductosForm.vue')
      },
      {
        path: 'inventario/productos/:EmpId/:ProdId/editar',
        name: 'ProductosEditar',
        component: () => import('@/views/Inventario/Productos/ProductosForm.vue'),
        props: true
      },


      // PRODUCTO ANTERIOR
            {
        path: 'inventario/articulos',
        name: 'Articulos',
        component: () => import('@/views/Inventario/Articulos/ArticulosList.vue')
      },
      {
        path: 'inventario/articulos/nuevo',
        name: 'ArticulosNuevo',
        component: () => import('@/views/Inventario/Articulos/ArticulosForm.vue')
      },
      {
        path: 'inventario/articulos/:EmpId/:ArtId/editar',
        name: 'ArticulosEditar',
        component: () => import('@/views/Inventario/Articulos/ArticulosForm.vue'),
        props: true
      },

      // Informes de inventario
      {
        path: 'informes-inventario/existencias',
        name: 'Existencias',
        component: () => import('@/views/InformesInventario/Existencias.vue')
      },
      {
        path: 'informes-inventario/kardex',
        name: 'Kardex',
        component: () => import('@/views/InformesInventario/Kardex.vue')
      },
      {
        path: 'informes-inventario/kardex/:EmpId/:MovId/detalle',
        name: 'KardexDetalle',
        component: () => import('@/views/InformesInventario/KardexDetalle.vue')
      },
      {
        path: 'informes-inventario/existencia-articulo',
        name: 'ExistenciaArticulo',
        component: () => import('@/views/InformesInventario/ExistenciaArticulo.vue')
      },
      {
        path: 'informes-inventario/existencia-producto',
        name: 'ExistenciaProducto',
        component: () => import('@/views/InformesInventario/ExistenciaProducto.vue')
      },
      {
        path: 'informes-inventario/ajustes/nuevo',
        name: 'AjusteNuevo',
        component: () => import('@/views/InformesInventario/AjusteForm.vue')
      },
      {
        path: 'informes-inventario/cambio-bodega',
        name: 'CambioBodega',
        component: () => import('@/views/InformesInventario/CambioBodega.vue')
      },

      // Informes en CSV
      {
        path: 'informes',
        name: 'Informes',
        component: () => import('@/views/Informes/Informes.vue')
      },

      


      // Clientes
      {
        path: 'clientes',
        name: 'Clientes',
        component: () => import('@/views/Clientes/ClientesList.vue'),
        meta: { bloqueadoVendedor: true }
      },
      {
        path: 'clientes/nuevo',
        name: 'ClientesNuevo',
        component: () => import('@/views/Clientes/ClientesForm.vue')
      },
      {
        path: 'clientes/:EmpId/:TerId/editar',
        name: 'ClientesEditar',
        component: () => import('@/views/Clientes/ClientesForm.vue'),
        props: true
      },

      // Proveedores
      {
        path: 'proveedores',
        name: 'Proveedores',
        component: () => import('@/views/Proveedores/ProveedoresList.vue'),
        meta: { bloqueadoVendedor: true }
      },
      {
        path: 'proveedores/nuevo',
        name: 'ProveedoresNuevo',
        component: () => import('@/views/Proveedores/ProveedoresForm.vue')
      },
      {
        path: 'proveedores/:EmpId/:TerId/editar',
        name: 'ProveedoresEditar',
        component: () => import('@/views/Proveedores/ProveedoresForm.vue'),
        props: true
      },

      // Talleres
      {
        path: 'talleres',
        name: 'Talleres',
        component: () => import('@/views/Talleres/TalleresList.vue'),
        meta: { bloqueadoVendedor: true }
      },
      {
        path: 'talleres/nuevo',
        name: 'TalleresNuevo',
        component: () => import('@/views/Talleres/TalleresForm.vue')
      },
      {
        path: 'talleres/:EmpId/:TerId/editar',
        name: 'TalleresEditar',
        component: () => import('@/views/Talleres/TalleresForm.vue'),
        props: true
      },


      // Ventas 
      
      {
        path: 'ventas/vendedores',
        name: 'Vendedores',
        component: () => import('@/views/Ventas/VendedoresList.vue')
      },
      {
        path: 'ventas/vendedores/nuevo',
        name: 'VendedoresNuevo',
        component: () => import('@/views/Ventas/VendedoresForm.vue')
      },
      {
        path: 'ventas/vendedores/:EmpId/:VdrId/editar',
        name: 'VendedoresEditar',
        component: () => import('@/views/Ventas/VendedoresForm.vue'),
        props: true
      },

      { path: 'ventas', name: 'Ventas', 
        component: () => import('@/views/Ventas/VentasList.vue') 
      },
      {
        path: 'ventas/nueva',  name: 'VentasNuevo',
        component: () => import('@/views/Ventas/VentasForm.vue')
      },
      {
        path: 'ventas/nueva2',  name: 'VentasNuevo2',
        component: () => import('@/views/Ventas/VentasForm2.vue')
      },
      {
        path: 'ventas/:EmpId/:VentaId/detalle', name: 'VentasDetalle',
        component: () => import('@/views/Ventas/VentasDetalle.vue'),
        props: true
      },

      // Compras 
      { path: 'compras', name: 'ComprasList', component: () => import('@/views/Compras/ComprasList.vue') },
      { path: 'compras/nueva', name: 'CompraNueva', component: () => import('@/views/Compras/CompraForm.vue') },
      {
        path: 'compras/:EmpId/:ComId/detalle',
        name: 'CompraDetalle',
        component: () => import('@/views/Compras/CompraDetalle.vue'),
        props: true
      },




      // Orden de produccion
      // Tres rutas, pero la tercera es un DETALLE y no un editar: una orden de produccion no
      // se edita ni se anula, el backend solo tiene alta y consulta.
      {
        path: 'orden-produccion',
        name: 'OrdenProduccionList',
        component: () => import('@/views/OrdenProduccion/OrdenProduccionList.vue')
      },
      {
        path: 'orden-produccion/nueva',
        name: 'OrdenProduccionNueva',
        component: () => import('@/views/OrdenProduccion/OrdenProduccionForm.vue')
      },
      {
        path: 'orden-produccion/:EmpId/:OrdId',
        name: 'OrdenProduccionDetalle',
        component: () => import('@/views/OrdenProduccion/OrdenProduccionDetalle.vue'),
        props: true
      },

      // Prestamos / Empenos / Pagos
      { path: 'prestamos', name: 'Prestamos', component: () => import('@/views/Prestamos/PrestamosList.vue') },
      {
        path: 'prestamos/nuevo',
        name: 'PrestamosNuevo',
        component: () => import('@/views/Prestamos/PrestamosForm.vue')
      },
      {
        path: 'prestamos/:EmpId/:PresId',
        name: 'PrestamosDetalle',
        component: () => import('@/views/Prestamos/PrestamosDetalle.vue'),
        props: true
      },
      { path: 'empenos', name: 'Empenos', component: () => import('@/views/Empenos/EmpenosList.vue') },
      { path: 'empenos/nuevo', name: 'EmpenosNuevo', component: () => import('@/views/Empenos/EmpenosForm.vue') },
      {
        path: 'empenos/:EmpId/:EmpenoId/detalle',
        name: 'EmpenosDetalle',
        component: () => import('@/views/Empenos/EmpenosDetalle.vue'),
        props: true
      },
      { path: 'empenos/pagos', name: 'EmpenosPagos', component: () => import('@/views/Empenos/PagosEmpenos.vue') },
      { path: 'pagos', name: 'PagosList', component: () => import('@/views/Pagos/PagosList.vue') },
      { path: 'pagos/nuevo', name: 'PagosNuevo', component: () => import('@/views/Pagos/PagosForm.vue') },
      {
        path: 'pagos/:EmpId/:PagoId',
        name: 'PagosDetalle',
        component: () => import('@/views/Pagos/PagosDetalle.vue'),
        props: true
      },
      
      
      // Gastos
      {
        path: 'gastos',
        name: 'Gastos',
        component: () => import('@/views/Gastos/GastosList.vue')
      },
      {
        path: 'gastos/nuevo',
        name: 'GastosNuevo',
        component: () => import('@/views/Gastos/GastosForm.vue')
      },
      {
        path: 'gastos/:EmpId/:GasId/editar',
        name: 'GastosEditar',
        component: () => import('@/views/Gastos/GastosForm.vue'),
        props: true
      },
      {
        path: 'gastos/:EmpId/:GasId',
        name: 'GastosDetalle',
        component: () => import('@/views/Gastos/GastosDetalle.vue'),
        props: true
      },

      // Contabilidad
      // Las tres rutas de Movimiento en caja NO son las del patron List + Form: la tercera es
      // un DETALLE, no un editar. Un movimiento de caja no se edita nunca, solo se anula.
      {
        path: 'contabilidad/movimiento-caja',

        meta: { soloAdmin: true },
        name: 'MovimientoCaja',
        component: () => import('@/views/Contabilidad/MovimientoCaja/MovimientoCajaList.vue')
      },
      {
        path: 'contabilidad/movimiento-caja/nuevo',

        meta: { soloAdmin: true },
        name: 'MovimientoCajaNuevo',
        component: () => import('@/views/Contabilidad/MovimientoCaja/MovimientoCajaForm.vue')
      },
      {
        path: 'contabilidad/movimiento-caja/:EmpId/:MovId',

        meta: { soloAdmin: true },
        name: 'MovimientoCajaDetalle',
        component: () => import('@/views/Contabilidad/MovimientoCaja/MovimientoCajaDetalle.vue'),
        props: true
      },
      {
        path: 'contabilidad/cuentas-por-cobrar',

        meta: { soloAdmin: true },
        name: 'CuentasPorCobrar',
        component: () =>
          import('@/views/Contabilidad/Cuentas/CuentasPorCobrarList.vue')
      },
      // CuentaForm sirve para los dos tipos: la ruta le pasa el tipo como prop
      {
        path: 'contabilidad/cuentas-por-cobrar/nuevo',

        meta: { soloAdmin: true },
        name: 'CuentasPorCobrarNuevo',
        component: () => import('@/views/Contabilidad/Cuentas/CuentaForm.vue'),
        props: { tipo: 'POR_COBRAR' }
      },
      {
        path: 'contabilidad/cuentas-por-cobrar/:EmpId/:EstcueId/editar',

        meta: { soloAdmin: true },
        name: 'CuentasPorCobrarEditar',
        component: () => import('@/views/Contabilidad/Cuentas/CuentaForm.vue'),
        props: (route) => ({ ...route.params, tipo: 'POR_COBRAR' })
      },
      {
        path: 'contabilidad/cuentas-por-cobrar-sistema',

        meta: { soloAdmin: true },
        name: 'CuentasPorCobrarSistema',
        component: () =>
          import('@/views/Contabilidad/EstadoCuentasSistema/EstadoCuentaPorCobrar.vue')
      },
      {
        path: 'contabilidad/cuentas-por-pagar-sistema',

        meta: { soloAdmin: true },
        name: 'CuentasPorPagarSistema',
        component: () =>
          import('@/views/Contabilidad/EstadoCuentasSistema/EstadoCuentaPorPagar.vue')
      },
      {
        path: 'contabilidad/cuentas-por-pagar',

        meta: { soloAdmin: true },
        name: 'CuentasPorPagar',
        component: () =>
          import('@/views/Contabilidad/Cuentas/CuentasPorPagarList.vue')
      },
      {
        path: 'contabilidad/cuentas-por-pagar/nuevo',

        meta: { soloAdmin: true },
        name: 'CuentasPorPagarNuevo',
        component: () => import('@/views/Contabilidad/Cuentas/CuentaForm.vue'),
        props: { tipo: 'POR_PAGAR' }
      },
      {
        path: 'contabilidad/cuentas-por-pagar/:EmpId/:EstcueId/editar',

        meta: { soloAdmin: true },
        name: 'CuentasPorPagarEditar',
        component: () => import('@/views/Contabilidad/Cuentas/CuentaForm.vue'),
        props: (route) => ({ ...route.params, tipo: 'POR_PAGAR' })
      },
      {
        path: 'contabilidad/resumen-ventas',
        meta: { soloAdmin: true },
        name: 'ResumenVentas',
        component: () => import('@/views/Contabilidad/Resumen/ResumenVentas.vue')
      },
      {
        path: 'contabilidad/resumen-compras',

        meta: { soloAdmin: true },
        name: 'ResumenCompras',
        component: () => import('@/views/Contabilidad/Resumen/ResumenCompras.vue')
      },
      {
        path: 'contabilidad/resumen-empenos',

        meta: { soloAdmin: true },
        name: 'ResumenEmpenos',
        component: () => import('@/views/Contabilidad/Resumen/ResumenEmpenos.vue')
      },

      // Administracion
      //usuarios
      { 
        path: 'administracion/usuarios',
        meta: { bloqueadoVendedor: true },
        name: 'Usuarios', 
        component: () => import('@/views/Administracion/Usuarios/UsuarioList.vue')
      },

      { 
        path: 'administracion/usuarios/nuevo',
        meta: { bloqueadoVendedor: true },
        name: 'UsuarioNuevo', 
        component: () => import('@/views/Administracion/Usuarios/UsuarioForm.vue')
      },
      { 
        path: 'administracion/usuarios/:UsuId/editar',
        meta: { bloqueadoVendedor: true },
        name: 'UsuarioEditar', 
        component:  () => import('@/views/Administracion/Usuarios/UsuarioForm.vue')
      },  
      //empresas
   
      {
        path: 'administracion/empresas',
        meta: { bloqueadoVendedor: true },
        name: 'Empresas',
        component: () => import('@/views/Administracion/Empresas/EmpresaList.vue')
      },
      {
        path: 'administracion/empresas/:EmpId/editar',
        meta: { bloqueadoVendedor: true },
        name: 'EmpresaEditar',
        component: () => import('@/views/Administracion/Empresas/EmpresaForm.vue'),
        props: true
      },



      //asingar usuario empresa
      {
        path: 'administracion/asignacion-usuario',
        meta: { bloqueadoVendedor: true },
        name: 'AsignacionUsuario',
        component: () =>
          import('@/views/Administracion/AsignacionUsuario/AsignacionUsuario.vue')
      },
      //tipo documento
      {
        path: 'administracion/tipos-documento',
        meta: { bloqueadoVendedor: true },
        name: 'TiposDocumento',
        component: () => import('@/views/Administracion/TiposDocumento/TiposDocumentoList.vue')
      },
      {
        path: 'administracion/tipos-documento/nuevo',
        meta: { bloqueadoVendedor: true },
        name: 'TiposDocumentoNuevo',
        component: () => import('@/views/Administracion/TiposDocumento/TiposDocumentoForm.vue')
      },
      {
        path: 'administracion/tipos-documento/:EmpId/:TipDocId/editar',
        meta: { bloqueadoVendedor: true },
        name: 'TiposDocumentoEditar',
        component: () => import('@/views/Administracion/TiposDocumento/TiposDocumentoForm.vue'),
        props: true
      },
      //tipo gasto
      {
        path: 'administracion/tipos-gastos',
        meta: { bloqueadoVendedor: true },
        name: 'TiposGastos',
        component: () => import('@/views/Administracion/TiposGastos/TiposGastosList.vue')
      },
      {
        path: 'administracion/tipos-gastos/nuevo',
        meta: { bloqueadoVendedor: true },
        name: 'TiposGastosNuevo',
        component: () => import('@/views/Administracion/TiposGastos/TiposGastosForm.vue')
      },
      {
        path: 'administracion/tipos-gastos/:EmpId/:TipGasId/editar',
        meta: { bloqueadoVendedor: true },
        name: 'TiposGastosEditar',
        component: () => import('@/views/Administracion/TiposGastos/TiposGastosForm.vue'),
        props: true
      },
      //promociones
      {
        path: 'administracion/promociones',
        meta: { bloqueadoVendedor: true },
        name: 'Promociones',
        component: () => import('@/views/Administracion/Promociones/PromocionesList.vue')
      },
      {
        path: 'administracion/promociones/nuevo',
        meta: { bloqueadoVendedor: true },
        name: 'PromocionesNuevo',
        component: () => import('@/views/Administracion/Promociones/PromocionesForm.vue')
      },
      {
        path: 'administracion/promociones/:EmpId/:PromoId/editar',
        meta: { bloqueadoVendedor: true },
        name: 'PromocionesEditar',
        component: () => import('@/views/Administracion/Promociones/PromocionesForm.vue'),
        props: true
      },
      //configuraciones
      {
        path: 'administracion/configuraciones',
        meta: { bloqueadoVendedor: true },
        name: 'Configuraciones',
        component: () => import('@/views/Administracion/Configuraciones/ConfiguracionesList.vue')
      },
      {
        path: 'administracion/configuraciones/nuevo',
        meta: { bloqueadoVendedor: true },
        name: 'ConfiguracionesNuevo',
        component: () => import('@/views/Administracion/Configuraciones/ConfiguracionesForm.vue')
      },
      {
        path: 'administracion/configuraciones/:EmpId/:ConfId/editar',
        meta: { bloqueadoVendedor: true },
        name: 'ConfiguracionesEditar',
        component: () => import('@/views/Administracion/Configuraciones/ConfiguracionesForm.vue'),
        props: true
      }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/login' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from) => {
  const authStore = useAuthStore()

  if (!to.meta.public && !authStore.isAuthenticated) {
    return { name: 'Login' }
  }

  // Contabilidad (estado de cuenta y movimiento en caja) es solo del ADMINISTRADOR: el backend le
  // responde 401 al VENDEDOR. Se corta aqui para que no llegue a una pantalla vacia por URL directa.
  if (to.matched.some((r) => r.meta.soloAdmin) && authStore.rol !== 'ADMINISTRADOR') {
    Swal.fire('Usuario no permitido', 'No tiene permisos para acceder a esta opción.', 'warning')
    // Navegando dentro de la app se queda donde estaba; si entro por URL (sin ruta previa), a Inicio.
    return from.matched.length ? false : { name: 'Inicio' }
  }

  // Listados de Clientes, Proveedores y Talleres y todas las pantallas de Administracion: el
  // VENDEDOR no entra ni escribiendo la URL. Los formularios de Clientes/Proveedores/Talleres no
  // se bloquean porque se abren desde otras ventanillas.
  if (to.matched.some((r) => r.meta.bloqueadoVendedor) && authStore.rol === 'VENDEDOR') {
    Swal.fire('No autorizado', 'No tiene permisos para acceder a esta opción.', 'warning')
    return { name: 'Inicio' }
  }

  if (to.name === 'Login' && authStore.isAuthenticated) {
    return { name: 'Inicio' }
  }

  return true
})

export default router
