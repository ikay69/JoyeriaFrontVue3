<template>
  <v-container fluid class="pa-6">
    <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-4">
      <div class="d-flex align-center ga-2 flex-wrap">
        <v-btn icon="mdi-arrow-left" variant="tonal" size="small" @click="$router.back()" />
        <h1 class="text-h5">Préstamo {{ prestamo ? `N.º ${prestamo.presId}` : '' }}</h1>
        <template v-if="prestamo">
          <v-chip :color="infoTipo(prestamo.presTipo).color" size="small" variant="tonal">
            {{ infoTipo(prestamo.presTipo).texto }}
          </v-chip>
          <v-chip :color="infoEstado(prestamo.presEstado).color" size="small" variant="flat">
            {{ infoEstado(prestamo.presEstado).texto }}
          </v-chip>
        </template>
      </div>
      <div v-if="prestamo" class="d-flex flex-wrap ga-2">
        <!-- Editar: estado, valor, fecha de compromiso y observaciones. Anular no revierte inventario ni caja. -->
        <v-btn variant="tonal" prepend-icon="mdi-pencil" @click="dialogEditar = true">Editar</v-btn>
        <v-btn
          variant="tonal"
          color="error"
          prepend-icon="mdi-cancel"
          :disabled="prestamo.presEstado === 'ANULADO'"
          :title="prestamo.presEstado === 'ANULADO' ? 'El préstamo ya está anulado' : 'Anular el préstamo'"
          @click="anular"
        >
          Anular
        </v-btn>
      </div>
    </div>

    <div v-if="cargando" class="d-flex justify-center py-10">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <template v-else-if="prestamo">
      <v-alert v-if="prestamo.presEstado === 'ANULADO'" type="error" variant="tonal" class="mb-4">
        Préstamo anulado
        <span v-if="prestamo.presFechaAnulacion">el {{ formatearFechaHora(prestamo.presFechaAnulacion) }}</span>
        <span v-if="prestamo.presUsuarioAnulador"> por {{ prestamo.presUsuarioAnulador }}</span>.
      </v-alert>

      <v-card class="pa-6 mb-4" elevation="1">
        <div class="text-subtitle-2 mb-3">Datos del préstamo</div>
        <v-row dense>
          <v-col v-for="campo in camposDatos" :key="campo.etiqueta" cols="12" sm="6" md="4" class="mb-2">
            <div class="text-caption text-medium-emphasis">{{ campo.etiqueta }}</div>
            <div class="font-weight-medium">{{ campo.valor }}</div>
          </v-col>
          <v-col cols="12">
            <div class="text-caption text-medium-emphasis">Observaciones</div>
            <div class="observaciones">{{ prestamo.presObservaciones || '-' }}</div>
          </v-col>
        </v-row>
      </v-card>

      <v-card class="pa-6 mb-4" elevation="1">
        <div class="text-subtitle-2 mb-3">Artículo y valores</div>
        <v-row dense>
          <v-col v-for="campo in camposValores" :key="campo.etiqueta" cols="12" sm="6" md="4" class="mb-2">
            <div class="text-caption text-medium-emphasis">{{ campo.etiqueta }}</div>
            <div class="font-weight-medium" :class="campo.clase">{{ campo.valor }}</div>
          </v-col>
        </v-row>
      </v-card>

      <v-card class="mb-4" elevation="1">
        <div class="d-flex align-center justify-space-between pa-4 pb-2">
          <span class="text-subtitle-2">Movimientos de inventario</span>
          <v-btn
            color="primary"
            variant="tonal"
            size="small"
            prepend-icon="mdi-keyboard-return"
            :disabled="prestamo.presEstado === 'ANULADO'"
            :title="prestamo.presEstado === 'ANULADO' ? 'El préstamo está anulado' : 'Registrar una devolución del taller'"
            @click="nuevaDevolucion"
          >
            Devolución
          </v-btn>
        </div>
        <div style="overflow-x: auto;">
          <v-table class="tabla-listado" density="compact">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Artículo</th>
                <th>Bodega</th>
                <th>Bolsa</th>
                <th>Propietario</th>
                <th class="text-end">Cantidad</th>
                <th class="text-end">Costo</th>
                <th>Motivo</th>
                <th>Usuario</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!movimientos.length">
                <td colspan="10" class="text-center py-6 text-medium-emphasis">Sin movimientos</td>
              </tr>
              <tr v-for="mov in movimientos" :key="mov.movId">
                <td class="text-no-wrap">{{ formatearFechaHora(mov.movFecha) }}</td>
                <td>
                  <v-chip :color="mov.movTipo === 'ENTRADA' ? 'success' : 'error'" size="small" variant="tonal">
                    {{ mov.movTipo }}
                  </v-chip>
                </td>
                <td>
                  {{ mov.movArticuloNombre || '-' }}
                  <div v-if="mov.movArticuloSku" class="text-caption text-medium-emphasis">{{ mov.movArticuloSku }}</div>
                </td>
                <td>{{ mov.movBodegaNombre || '-' }}</td>
                <td class="text-no-wrap">{{ textoBolsa(mov.movBolsa) }}</td>
                <td>{{ mov.movPropietarioNombre || '-' }}</td>
                <td class="text-end">{{ formatearCantidad(mov.movCantidad) }}</td>
                <td class="text-end">{{ formatearMoneda(mov.movCosto) }}</td>
                <td class="text-no-wrap">{{ mov.movMotivo || '-' }}</td>
                <td>{{ mov.movUsuario || '-' }}</td>
              </tr>
            </tbody>
          </v-table>
        </div>
      </v-card>

      <v-card elevation="1">
        <div class="d-flex align-center justify-space-between pa-4 pb-2">
          <span class="text-subtitle-2">Movimientos de caja</span>
          <div class="d-flex align-center ga-4">
            <span v-if="movimientosCaja.length" class="text-body-2">
              Total activos: <strong>{{ formatearMoneda(totalCaja) }}</strong>
            </span>
            <v-btn
              color="primary"
              variant="tonal"
              size="small"
              prepend-icon="mdi-cash-plus"
              :disabled="prestamo.presEstado === 'ANULADO'"
              :title="prestamo.presEstado === 'ANULADO' ? 'El préstamo está anulado' : 'Registrar un movimiento de caja de este préstamo'"
              @click="nuevoMovimientoCaja"
            >
              Nuevo movimiento
            </v-btn>
          </div>
        </div>
        <div style="overflow-x: auto;">
          <v-table class="tabla-listado" density="compact">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Motivo</th>
                <th>Método de pago</th>
                <th class="text-end">Valor</th>
                <th>Observaciones</th>
                <th>Usuario</th>
                <th class="text-center">Estado</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!movimientosCaja.length">
                <td colspan="8" class="text-center py-6 text-medium-emphasis">
                  Sin movimientos de caja. El cobro de préstamos todavía no está disponible.
                </td>
              </tr>
              <tr
                v-for="caja in movimientosCaja"
                :key="caja.movcajId"
                :class="{ anulado: Number(caja.movcajEstado) === 0 }"
              >
                <td class="text-no-wrap">{{ formatearFechaHora(caja.movcajFecha) }}</td>
                <td>{{ caja.movcajTipo }}</td>
                <td class="text-no-wrap">{{ caja.movcajMotivo }}</td>
                <td>{{ caja.movcajMetodoPago === 'TRANSACCION' ? 'Transacción' : caja.movcajMetodoPago === 'EFECTIVO' ? 'Efectivo' : caja.movcajMetodoPago || '-' }}</td>
                <td class="text-end valor">{{ formatearMoneda(caja.movcajValor) }}</td>
                <td>{{ caja.movcajObservaciones || '-' }}</td>
                <td>{{ caja.movcajUsuario || '-' }}</td>
                <td class="text-center">
                  <v-chip
                    :color="Number(caja.movcajEstado) === 0 ? 'error' : 'success'"
                    size="small"
                    variant="tonal"
                    :title="Number(caja.movcajEstado) === 0 ? textoAnulacionCaja(caja) : ''"
                  >
                    {{ Number(caja.movcajEstado) === 0 ? 'Anulado' : 'Activo' }}
                  </v-chip>
                </td>
              </tr>
            </tbody>
          </v-table>
        </div>
      </v-card>

      <!-- Los gastos NO modifican el prestamo, y su salida de caja no aparece arriba: su origen es el gasto. -->
      <v-card elevation="1" class="mt-4">
        <div class="d-flex align-center justify-space-between pa-4 pb-2">
          <span class="text-subtitle-2">Gastos del préstamo</span>
          <div class="d-flex align-center ga-4">
            <span v-if="gastos.length" class="text-body-2">
              Total activos: <strong>{{ formatearMoneda(totalGastos) }}</strong>
            </span>
            <!-- El backend rechaza un gasto sobre un prestamo ANULADO -->
            <v-btn
              color="primary"
              variant="tonal"
              size="small"
              prepend-icon="mdi-receipt-text-plus"
              :disabled="prestamo.presEstado === 'ANULADO'"
              :title="prestamo.presEstado === 'ANULADO' ? 'El préstamo está anulado' : 'Registrar un gasto de este préstamo'"
              @click="nuevoGasto"
            >
              Nuevo gasto
            </v-btn>
          </div>
        </div>
        <div style="overflow-x: auto;">
          <v-table class="tabla-listado" density="compact">
            <thead>
              <tr>
                <th>N.º</th>
                <th>Fecha</th>
                <th>Tipo de gasto</th>
                <th>Descripción</th>
                <th>Método de pago</th>
                <th class="text-end">Monto</th>
                <th>Usuario</th>
                <th class="text-center">Estado</th>
                <th class="text-center" style="width: 56px"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!gastos.length">
                <td colspan="9" class="text-center py-6 text-medium-emphasis">
                  El préstamo no tiene gastos
                </td>
              </tr>
              <tr
                v-for="gasto in gastos"
                :key="gasto.gasId"
                :class="{ anulado: Number(gasto.gasEstado) === 0 }"
              >
                <td>{{ gasto.gasId }}</td>
                <td class="text-no-wrap">{{ formatearFechaHora(gasto.gasFecha) }}</td>
                <td>{{ gasto.gasTipoGasto || '-' }}</td>
                <td>{{ gasto.gasDescripcion || '-' }}</td>
                <td>{{ textoMetodoPago(gasto.gasMetodoPago) }}</td>
                <td class="text-end valor">{{ formatearMoneda(gasto.gasMonto) }}</td>
                <td>{{ gasto.gasUsuario || '-' }}</td>
                <td class="text-center">
                  <v-chip
                    :color="Number(gasto.gasEstado) === 0 ? 'error' : 'success'"
                    size="small"
                    variant="tonal"
                    :title="Number(gasto.gasEstado) === 0 ? textoAnulacionGasto(gasto) : ''"
                  >
                    {{ Number(gasto.gasEstado) === 0 ? 'Anulado' : 'Activo' }}
                  </v-chip>
                </td>
                <td class="text-center">
                  <v-btn
                    icon="mdi-eye"
                    size="small"
                    variant="text"
                    title="Ver el gasto"
                    @click="verGasto(gasto)"
                  />
                </td>
              </tr>
            </tbody>
          </v-table>
        </div>
      </v-card>
    </template>

    <PrestamoEditarDialog
      v-model="dialogEditar"
      :id-empresa="idEmpresa"
      :prestamo="prestamo"
      @guardado="actualizarPrestamo"
    />
  </v-container>
</template>

<script>
import Swal from 'sweetalert2'
import prestamoService from '@/services/prestamoService'
import PrestamoEditarDialog from './PrestamoEditarDialog.vue'
import {
  anularPrestamo,
  infoTipo,
  infoEstado,
  formatearMoneda,
  formatearCantidad,
  formatearFechaCorta,
  formatearFechaHora,
  mensajeError
} from './prestamosComun'

const BOLSAS = {
  DISPONIBLE: 'Disponible',
  RESERVADO: 'Reservado',
  PRESTADO_A_TALLER: 'Prestado a taller',
  RECIBIDO_DE_TALLER: 'Recibido de taller',
  EN_GARANTIA_EMPENO: 'En garantía/empeño',
  EN_REPARACION: 'En reparación'
}

export default {
  name: 'PrestamosDetalle',

  components: { PrestamoEditarDialog },

  data() {
    return {
      prestamo: null,
      cargando: false,
      dialogEditar: false
    }
  },

  computed: {
    idEmpresa() {
      return Number(this.$route.params.EmpId)
    },
    idPrestamo() {
      return Number(this.$route.params.PresId)
    },
    movimientos() {
      return this.prestamo?.movimientos || []
    },
    movimientosCaja() {
      return this.prestamo?.movimientosCaja || []
    },
    gastos() {
      return this.prestamo?.gastos || []
    },
    // neto de la caja del prestamo: entradas menos salidas; los anulados no suman
    totalCaja() {
      return this.movimientosCaja
        .filter((c) => Number(c.movcajEstado) !== 0)
        .reduce((total, c) => {
          const valor = Number(c.movcajValor) || 0
          return c.movcajTipo === 'SALIDA' ? total - valor : total + valor
        }, 0)
    },
    // los anulados no suman
    totalGastos() {
      return this.gastos
        .filter((g) => Number(g.gasEstado) !== 0)
        .reduce((total, g) => total + (Number(g.gasMonto) || 0), 0)
    },
    camposDatos() {
      const p = this.prestamo
      return [
        { etiqueta: 'Taller', valor: p.presTerceroNombre || '-' },
        { etiqueta: 'Bodega', valor: p.presBodegaNombre || '-' },
        { etiqueta: 'Vendedor', valor: p.presVendedorNombre || 'Sin vendedor' },
        { etiqueta: 'Fecha de creación', valor: formatearFechaHora(p.presFecCreacion) },
        { etiqueta: 'Fecha de compromiso', valor: formatearFechaCorta(p.presFechaCompromiso) },
        { etiqueta: 'Usuario', valor: p.presUsuario || '-' }
      ]
    },
    camposValores() {
      const p = this.prestamo
      const prestada = Number(p.presCantidadPrestada) || 0
      const devuelta = Number(p.presCantidadDevuelta) || 0
      const valor = Number(p.presValorPrestamo) || 0
      const pagado = Number(p.presValorPagado) || 0
      return [
        { etiqueta: 'Artículo', valor: p.presArticuloNombre || '-' },
        { etiqueta: 'Cantidad prestada', valor: formatearCantidad(p.presCantidadPrestada) },
        { etiqueta: 'Cantidad devuelta', valor: formatearCantidad(p.presCantidadDevuelta) },
        { etiqueta: 'Cantidad pendiente', valor: formatearCantidad(prestada - devuelta), clase: prestada - devuelta > 0 ? 'text-warning' : '' },
        { etiqueta: 'Costo unitario', valor: formatearMoneda(p.presCostoUnitario) },
        { etiqueta: 'Costo total', valor: formatearMoneda((Number(p.presCostoUnitario) || 0) * prestada) },
        { etiqueta: 'Valor del préstamo', valor: formatearMoneda(p.presValorPrestamo) },
        { etiqueta: 'Valor pagado', valor: formatearMoneda(p.presValorPagado), clase: 'text-success' },
        { etiqueta: 'Saldo por cobrar', valor: formatearMoneda(Math.max(0, valor - pagado)) }
      ]
    }
  },

  created() {
    this.cargar()
  },

  methods: {
    infoTipo,
    infoEstado,
    formatearMoneda,
    formatearCantidad,
    formatearFechaHora,

    async cargar() {
      if (!Number.isInteger(this.idEmpresa) || !Number.isInteger(this.idPrestamo)) {
        await Swal.fire('Error', 'Préstamo inválido', 'error')
        this.$router.back()
        return
      }
      this.cargando = true
      try {
        const { data } = await prestamoService.getById({ idEmpresa: this.idEmpresa, idPrestamo: this.idPrestamo })
        this.prestamo = data.data || null
        if (!this.prestamo) throw new Error('sin datos')
      } catch (error) {
        const mensaje = error.response?.status >= 500
          ? 'Error al traer el préstamo'
          : mensajeError(error, 'No se pudo cargar el detalle del préstamo')
        await Swal.fire('Error', mensaje, 'error')
        this.$router.back()
      } finally {
        this.cargando = false
      }
    },

    // /updateprestamo devuelve solo las columnas pres*: se conservan movimientos, caja y gastos
    actualizarPrestamo(actualizado) {
      if (actualizado) this.prestamo = { ...this.prestamo, ...actualizado }
      else this.cargar()
    },

    async anular() {
      const actualizado = await anularPrestamo(this.idEmpresa, this.prestamo)
      if (actualizado) this.actualizarPrestamo(actualizado)
    },

    textoBolsa(bolsa) {
      return BOLSAS[bolsa] || bolsa || '-'
    },

    textoMetodoPago(metodo) {
      if (metodo === 'TRANSACCION') return 'Transacción'
      if (metodo === 'EFECTIVO') return 'Efectivo'
      return metodo || '-'
    },

    textoAnulacionGasto(gasto) {
      return [
        gasto.gasMotivoAnulacion,
        gasto.gasFechaAnulacion ? formatearFechaHora(gasto.gasFechaAnulacion) : '',
        gasto.gasUsuarioAnulador
      ].filter(Boolean).join(' · ')
    },

    // GastosForm lee el origen de la query; al guardar hace router.back() y esta ficha se recarga.
    nuevoGasto() {
      this.$router.push({
        name: 'GastosNuevo',
        query: { tipoOrigen: 'PRESTAMO', idOrigen: String(this.prestamo.presId) }
      })
    },

    // Pendientes del backend: todavia no existen las rutas de devolucion ni de cobro del prestamo
    nuevaDevolucion() {
      Swal.fire('En desarrollo', 'La devolución de préstamos todavía está en desarrollo.', 'info')
    },

    nuevoMovimientoCaja() {
      Swal.fire('En desarrollo', 'Los movimientos de caja del préstamo todavía están en desarrollo.', 'info')
    },

    verGasto(gasto) {
      this.$router.push({
        name: 'GastosDetalle',
        params: { EmpId: gasto.gasEmp || this.idEmpresa, GasId: gasto.gasId }
      })
    },

    textoAnulacionCaja(caja) {
      return [
        caja.movcajMotivoAnulacion,
        caja.movcajFechaAnulacion ? formatearFechaHora(caja.movcajFechaAnulacion) : '',
        caja.movcajUsuarioAnulador
      ].filter(Boolean).join(' · ')
    }
  }
}
</script>

<style scoped>
.observaciones {
  white-space: pre-line;
  word-break: break-word;
}

.anulado .valor {
  text-decoration: line-through;
}

.anulado td {
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.tabla-listado :deep(.v-table__wrapper > table > thead > tr > th) {
  background-color: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
  font-weight: 600;
  white-space: nowrap;
  border-bottom: none;
}

.tabla-listado :deep(.v-table__wrapper > table > tbody > tr:hover > td) {
  background-color: rgba(var(--v-theme-primary), 0.06);
}
</style>
