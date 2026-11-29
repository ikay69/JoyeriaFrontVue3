<template>
  <v-dialog v-model="dialogVisible" max-width="1100" scrollable>
    <v-card>
      <v-card-title class="d-flex align-center justify-space-between">
        <span>Seleccionar préstamo</span>
        <v-btn icon="mdi-close" variant="text" title="Cerrar" @click="cerrar" />
      </v-card-title>

      <v-divider />

      <v-card-text class="pt-4">
        <v-row dense align="center" class="mb-2">
          <v-col cols="6" sm="3">
            <v-text-field
              v-model="filtros.fechaInicio"
              label="Fecha inicio"
              type="date"
              density="compact"
              variant="outlined"
              hide-details
            />
          </v-col>
          <v-col cols="6" sm="3">
            <v-text-field
              v-model="filtros.fechaFin"
              label="Fecha fin"
              type="date"
              density="compact"
              variant="outlined"
              hide-details
            />
          </v-col>
          <v-col cols="6" sm="2">
            <v-select
              v-model="filtros.tipoFiltro"
              :items="opcionesTipo"
              item-title="texto"
              item-value="valor"
              label="Tipo"
              density="compact"
              variant="outlined"
              hide-details
            />
          </v-col>
          <v-col cols="6" sm="2">
            <v-select
              v-model="filtros.estadoFiltro"
              :items="opcionesEstado"
              item-title="texto"
              item-value="valor"
              label="Estado"
              density="compact"
              variant="outlined"
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="2">
            <v-btn color="primary" variant="tonal" block @click="consultar">
              Consultar
            </v-btn>
          </v-col>
        </v-row>

        <v-row dense align="center" class="mb-2">
          <v-col cols="12" sm="6">
            <div class="d-flex align-center ga-2">
              <v-btn
                icon="mdi-magnify"
                variant="tonal"
                size="small"
                title="Buscar tercero"
                @click="dialogTercero = true"
              />
              <v-text-field
                :model-value="terceroFiltro ? terceroFiltro.Nombre : 'Todos los terceros'"
                label="Tercero"
                readonly
                density="compact"
                variant="outlined"
                hide-details
                class="flex-grow-1"
              >
                <template v-if="terceroFiltro" #append-inner>
                  <v-icon size="small" title="Quitar el filtro de tercero" @click.stop="quitarTercero">
                    mdi-close-circle
                  </v-icon>
                </template>
              </v-text-field>
            </div>
          </v-col>
        </v-row>

        <div style="overflow-x: auto;">
          <v-table class="tabla-listado" density="compact">
            <thead>
              <tr>
                <th class="text-center" style="width: 56px;">Sel.</th>
                <th>N.º</th>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Taller</th>
                <th>Artículo</th>
                <th class="text-end">Valor</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="cargando">
                <td colspan="8" class="text-center py-6">
                  <v-progress-circular indeterminate color="primary" />
                </td>
              </tr>
              <tr v-else-if="!prestamos.length">
                <td colspan="8" class="text-center py-6 text-medium-emphasis">
                  No hay registros para mostrar
                </td>
              </tr>
              <template v-else>
                <tr v-for="prestamo in prestamos" :key="prestamo.presId">
                  <td class="text-center">
                    <!-- El backend rechaza un gasto sobre un prestamo ANULADO -->
                    <v-btn
                      icon="mdi-check-circle-outline"
                      color="success"
                      size="small"
                      variant="text"
                      :disabled="prestamo.presEstado === 'ANULADO'"
                      :title="prestamo.presEstado === 'ANULADO' ? 'El préstamo está anulado' : 'Seleccionar este préstamo'"
                      @click="seleccionar(prestamo)"
                    />
                  </td>
                  <td>{{ prestamo.presId }}</td>
                  <td class="text-no-wrap">{{ formatearFechaHora(prestamo.presFecCreacion) }}</td>
                  <td>
                    <v-chip :color="infoTipo(prestamo.presTipo).color" size="small" variant="tonal">
                      {{ infoTipo(prestamo.presTipo).texto }}
                    </v-chip>
                  </td>
                  <td>{{ prestamo.presTerceroNombre || '-' }}</td>
                  <td>{{ prestamo.presArticuloNombre || '-' }}</td>
                  <td class="text-end">{{ formatearMoneda(prestamo.presValorPrestamo) }}</td>
                  <td>
                    <v-chip :color="infoEstado(prestamo.presEstado).color" size="small" variant="tonal">
                      {{ infoEstado(prestamo.presEstado).texto }}
                    </v-chip>
                  </td>
                </tr>
              </template>
            </tbody>
          </v-table>
        </div>

        <div class="d-flex align-center justify-center pa-4 ga-4">
          <v-btn v-if="pagina > 1" variant="outlined" @click="buscar(pagina - 1)">
            Anterior
          </v-btn>
          <span>Página {{ pagina }} de {{ totalPaginas }}</span>
          <v-btn v-if="pagina < totalPaginas" variant="outlined" @click="buscar(pagina + 1)">
            Siguiente
          </v-btn>
        </div>
      </v-card-text>
    </v-card>

    <TercerosSeleccionar
      v-model="dialogTercero"
      :id-empresa="idEmpresa"
      @seleccionar="onTerceroSeleccionado"
    />
  </v-dialog>
</template>

<script>
import Swal from 'sweetalert2'
import prestamoService from '@/services/prestamoService'
import TercerosSeleccionar from '@/components/common/TercerosSeleccionar.vue'
import {
  TIPOS_PRESTAMO,
  ESTADOS_PRESTAMO,
  infoTipo,
  infoEstado,
  formatearMoneda,
  formatearFechaHora,
  aFechaIso,
  mensajeError
} from '@/views/Prestamos/prestamosComun'

function diasInclusivos(fechaInicio, fechaFin) {
  const convertir = (valor) => {
    const [anio, mes, dia] = valor.split('-').map(Number)
    return Date.UTC(anio, mes - 1, dia)
  }
  return Math.floor((convertir(fechaFin) - convertir(fechaInicio)) / 86400000) + 1
}

export default {
  name: 'PrestamosSeleccionar',

  components: { TercerosSeleccionar },

  props: {
    modelValue: { type: Boolean, default: false },
    idEmpresa: { type: [Number, String], default: null }
  },

  emits: ['update:modelValue', 'seleccionar'],

  data() {
    const hoy = new Date()
    return {
      cargando: false,
      prestamos: [],
      cantData: 0,
      pagina: 1,
      dialogTercero: false,
      terceroFiltro: null,
      filtros: {
        fechaInicio: aFechaIso(new Date(hoy.getFullYear(), hoy.getMonth(), 1)),
        fechaFin: aFechaIso(hoy),
        tipoFiltro: 'TODOS',
        estadoFiltro: 'TODOS'
      },
      opcionesTipo: [{ valor: 'TODOS', texto: 'Todos' }, ...TIPOS_PRESTAMO],
      opcionesEstado: [{ valor: 'TODOS', texto: 'Todos' }, ...ESTADOS_PRESTAMO]
    }
  },

  computed: {
    dialogVisible: {
      get() {
        return this.modelValue
      },
      set(valor) {
        this.$emit('update:modelValue', valor)
      }
    },
    totalPaginas() {
      return Math.max(1, Math.ceil(this.cantData / 50))
    }
  },

  watch: {
    modelValue(visible) {
      if (visible) this.consultar()
    },
    idEmpresa() {
      // el tercero elegido es de la empresa anterior
      this.terceroFiltro = null
      this.dialogTercero = false
      if (this.modelValue) this.consultar()
    }
  },

  methods: {
    infoTipo,
    infoEstado,
    formatearMoneda,
    formatearFechaHora,

    consultar() {
      this.buscar(1)
    },

    async buscar(pagina) {
      if (!this.idEmpresa) {
        Swal.fire('Atención', 'Seleccione una empresa en la barra superior', 'warning')
        return
      }
      const { fechaInicio, fechaFin } = this.filtros
      if (!fechaInicio || !fechaFin) {
        Swal.fire('Atención', 'Las dos fechas son obligatorias', 'warning')
        return
      }
      const dias = diasInclusivos(fechaInicio, fechaFin)
      if (dias < 1) {
        Swal.fire('Atención', 'La fecha inicial no puede ser mayor que la fecha final', 'warning')
        return
      }
      if (dias > 94) {
        Swal.fire('Atención', 'El rango de fechas no puede superar los 94 días', 'warning')
        return
      }

      this.cargando = true
      try {
        const { data } = await prestamoService.getAll({
          idEmpresa: Number(this.idEmpresa),
          campoOrdenar: 1, // fecha de creacion
          orden: 'DESC',
          pagina,
          fechaInicio,
          fechaFin,
          estadoFiltro: this.filtros.estadoFiltro,
          tipoFiltro: this.filtros.tipoFiltro,
          idTercero: this.terceroFiltro ? Number(this.terceroFiltro.Id) : 0,
          idVendedor: 0,
          textoObservacion: null
        })
        this.prestamos = data.data || []
        this.cantData = data.cantData || 0
        this.pagina = Math.min(pagina, this.totalPaginas)
      } catch (error) {
        const mensaje = error.response?.status >= 500
          ? 'Error al listar los préstamos'
          : mensajeError(error, 'No se pudieron consultar los préstamos')
        Swal.fire('Error', mensaje, 'error')
      } finally {
        this.cargando = false
      }
    },

    onTerceroSeleccionado(tercero) {
      this.terceroFiltro = tercero
      this.consultar()
    },

    quitarTercero() {
      this.terceroFiltro = null
      this.consultar()
    },

    seleccionar(prestamo) {
      if (prestamo.presEstado === 'ANULADO') return
      this.$emit('seleccionar', prestamo)
      this.cerrar()
    },

    cerrar() {
      this.dialogVisible = false
    }
  }
}
</script>

<style scoped>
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
