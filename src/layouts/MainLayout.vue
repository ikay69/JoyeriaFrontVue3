<template>
  <v-app>
    <v-app-bar color="primary" density="comfortable">
      <v-app-bar-title class="d-none d-sm-flex">
        <v-icon start icon="mdi-diamond-stone" />
        Joyería Compra Venta
      </v-app-bar-title>

      <v-spacer />

      <v-select
        v-model="empresaSeleccionada"
        :items="empresas"
        item-title="Nombre"
        item-value="Id"
        label="Empresa"
        density="compact"
        variant="solo-filled"
        hide-details
        style="max-width: 260px"
        class="mr-4"
      />

      <v-btn variant="text" prepend-icon="mdi-logout" @click="cerrarSesion">
        Cerrar sesión
      </v-btn>
    </v-app-bar>

    <v-navigation-drawer
      v-model="drawer"
      :rail="rail"
      :rail-width="wider ? 80 : 56"
      permanent
      width="280"
      @click="rail = false"
    >
      <v-list-item
        :title="usuario"
        :subtitle="rol"
        prepend-icon="mdi-account-circle"
        class="py-3"
      >
        <template v-slot:append>
          <v-btn
            :inert="rail"
            icon="mdi-chevron-left"
            variant="text"
            @click.stop="rail = !rail"
          />
        </template>
      </v-list-item>
      
      <v-divider />

      <v-list density="compact" nav>
        <v-list-item :to="{ name: 'Inicio' }" prepend-icon="mdi-home" title="Inicio" />

        <!-- Solo ADMINISTRADOR: los listados usan getall*, reservados al administrador -->
        <v-list-group v-if="esAdministrador" value="inventario">
          <template #activator="{ props }">
            <v-list-item
              v-bind="props"
              prepend-icon="mdi-package-variant-closed"
              title="Inventario"
            />
          </template>
          <v-list-item :to="{ name: 'Bodegas' }" title="Bodegas" />
          <v-list-item :to="{ name: 'CategoriaList' }" title="Categorías" />
          <v-list-item :to="{ name: 'TipoProductos' }" title="Tipos de Productos" />
          <v-list-item :to="{ name: 'UnidadesMedida' }" title="Unidades de medida" />
          <v-list-item :to="{ name: 'Propiedades' }" title="Propiedades" />
          <v-list-item :to="{ name: 'Productos' }" title="Productos" />
          <v-list-item :to="{ name: 'Articulos' }" title="Artículos" />
        </v-list-group>

        <v-list-group value="informesInventario">
          <template #activator="{ props }">
            <v-list-item  v-bind="props"  prepend-icon="mdi-clipboard-text-clock"  title="Inf inventario"/>
          </template>
          <v-list-item :to="{ name: 'Existencias' }" title="Existencias" />
          <v-list-item :to="{ name: 'Kardex' }" title="Kardex" />
          <v-list-item :to="{ name: 'ExistenciaArticulo' }" title="Existencia artículo" />
          <v-list-item :to="{ name: 'ExistenciaProducto' }" title="Existencia producto" />
        </v-list-group>

        <!-- Ocultos al VENDEDOR; el router (meta.bloqueadoVendedor) tambien bloquea la URL directa -->
        <template v-if="!esVendedor">
          <v-list-item :to="{ name: 'Clientes' }" prepend-icon="mdi-account-group" title="Clientes" />
          <v-list-item :to="{ name: 'Proveedores' }" prepend-icon="mdi-storefront-outline" title="Proveedores" />
          <v-list-item :to="{ name: 'Talleres' }" prepend-icon="mdi mdi-factory" title="Talleres" />
        </template>

        <v-list-group value="ventas">
          <template #activator="{ props }">
            <v-list-item
              v-bind="props"
              prepend-icon="mdi-cash-register"
              title="Inf Ventas"
            />
          </template>
          <v-list-item v-if="esAdministrador" :to="{ name: 'Vendedores' }" title="Vendedores" />
          <v-list-item :to="{ name: 'Ventas' }" title="Ventas" />
        </v-list-group>

        <v-list-group value="informesCompras">
          <template #activator="{ props }">
            <v-list-item
              v-bind="props"
              prepend-icon="mdi-cart"
              title="Inf Compras"
            />
          </template>
          <v-list-item :to="{ name: 'ComprasList' }" title="Compras" />
        </v-list-group>
        
        <v-list-item v-if="esAdministrador" :to="{ name: 'OrdenProduccionList' }" prepend-icon="mdi-hammer-wrench" title="Fundir materiales" />
        <v-list-item :to="{ name: 'Prestamos' }" prepend-icon="mdi-hand-coin" title="Préstamos" class="bg-red text-white"/>
        <v-list-group value="informesEmpenos" >
          <template #activator="{ props }">
            <v-list-item
              v-bind="props"
              prepend-icon="mdi-diamond-stone"
              title="Inf Empeños"
            />
          </template>
          <v-list-item :to="{ name: 'Empenos' }" title="Empeños" />
          <v-list-item :to="{ name: 'EmpenosPagos' }" title="Pagos" />
        </v-list-group>
        <v-list-item :to="{ name: 'PagosList' }" prepend-icon="mdi-cash-plus" title="Pagos de clientes" />
        <v-list-item :to="{ name: 'Gastos' }" prepend-icon="mdi-cash-minus" title="Gastos"/>
        <v-list-item v-if="esAdministrador" :to="{ name: 'Informes' }" prepend-icon="mdi-file-chart" title="Informes" />

        <!-- Solo ADMINISTRADOR: el backend de estado de cuenta le responde 401 al VENDEDOR, y el
             router (meta.soloAdmin) bloquea estas rutas si se escriben a mano. -->
        <v-list-group v-if="esAdministrador" value="contabilidad">
          <template #activator="{ props }">
            <v-list-item v-bind="props" prepend-icon="mdi-book-open-variant" title="Contabilidad" />
          </template>
          <v-list-item :to="{ name: 'MovimientoCaja' }" title="Movimiento en caja" />
          <v-list-item :to="{ name: 'CuentasPorCobrar' }" title="Cuentas por cobrar" />
          <v-list-item :to="{ name: 'CuentasPorPagar' }" title="Cuentas por pagar" />
          <v-list-item :to="{ name: 'CuentasPorCobrarSistema' }" title="Cuentas por cobrar sistema" />
          <v-list-item :to="{ name: 'CuentasPorPagarSistema' }" title="Cuentas por pagar sistema" />
          <v-list-item :to="{ name: 'ResumenVentas' }" title="Resumen de ventas" />
          <v-list-item :to="{ name: 'ResumenCompras' }" title="Resumen de compras" />
          <v-list-item :to="{ name: 'ResumenEmpenos' }" title="Resumen de empeños" />
        </v-list-group>

        <v-list-group v-if="esAdministrador" value="administracion">
          <template #activator="{ props }">
            <v-list-item v-bind="props" prepend-icon="mdi-cog" title="Administración" />
          </template>
          <v-list-item :to="{ name: 'Usuarios' }" title="Usuarios"/>
          <v-list-item :to="{ name: 'Empresas' }" title="Empresas"/>
          <v-list-item :to="{ name: 'AsignacionUsuario' }" title="Asignación de usuario" />
          <v-list-item :to="{ name: 'TiposDocumento' }" title="Tipos de documento" />
          <v-list-item :to="{ name: 'TiposGastos' }" title="Tipos de gastos" />
          <v-list-item :to="{ name: 'Promociones' }" title="Promociones" />
          <v-list-item :to="{ name: 'Configuraciones' }" title="Configuraciones" />
        </v-list-group>
      </v-list>
    </v-navigation-drawer>

    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<script>
import Swal from 'sweetalert2'
import { useAuthStore } from '@/stores/auth'

export default {
  name: 'MainLayout',
  data() {
    return {
      drawer: true,
      rail: true,
      wider: false
    }
  },
  computed: {
    authStore() {
      return useAuthStore()
    },
    usuario() {
      return this.authStore.usuario
    },
    rol() {
      return this.authStore.rol
    },
    esAdministrador() {
      return this.rol === 'ADMINISTRADOR'
    },
    esVendedor() {
      return this.rol === 'VENDEDOR'
    },
    empresas() {
      return this.authStore.empresas
    },
    empresaSeleccionada: {
      get() {
        return this.authStore.empresaSeleccionada
      },
      set(idEmpresa) {
        this.authStore.setEmpresaSeleccionada(idEmpresa)
      }
    }
  },
  methods: {
    async cerrarSesion() {
      const resultado = await Swal.fire({
        title: '¿Cerrar sesión?',
        text: 'Se cerrará la sesión actual.',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, cerrar sesión',
        cancelButtonText: 'Cancelar'
      })

      if (resultado.isConfirmed) {
        this.authStore.logout()
        this.$router.push({ name: 'Login' })
      }
    }
  }
}
</script>
