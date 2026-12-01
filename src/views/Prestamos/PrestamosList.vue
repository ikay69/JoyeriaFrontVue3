<template>
  <v-container fluid class="pa-6">
    <div class="d-flex align-center justify-space-between mb-4 flex-wrap ga-2">
      <h1 class="text-h5">Préstamos</h1>
      <div class="d-flex ga-2">
        <!-- Pasa a VENCIDO los VIGENTE cuya fecha de compromiso ya paso -->
        <v-btn
          variant="tonal"
          prepend-icon="mdi-calendar-refresh"
          title="Marcar como vencidos los préstamos con fecha de compromiso pasada"
          :loading="actualizando"
          :disabled="actualizando"
          @click="actualizarVencidos"
        >
          Actualizar
        </v-btn>
        <v-btn color="primary" prepend-icon="mdi-plus" @click="irANuevo">Agregar</v-btn>
      </div>
    </div>

    <v-card class="pa-4 mb-4" elevation="1">
      <v-row dense align="center">
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="filtros.fechaInicio"
            label="Fecha inicio"
            type="date"
            density="compact"
            variant="outlined"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="filtros.fechaFin"
            label="Fecha fin"
            type="date"
            density="compact"
            variant="outlined"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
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
        <v-col cols="12" sm="6" md="3">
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
      </v-row>

      <v-row dense align="center" class="mt-2">
        <v-col cols="12" md="4">
          <div class="d-flex ga-2 align-center">
            <v-btn
              icon="mdi-magnify"
              variant="tonal"
              size="small"
              title="Buscar taller"
              @click="abrirDialogTaller"
            />
            <v-text-field
              :model-value="tallerFiltro ? tallerFiltro.Nombre : 'Todos los talleres'"
              label="Taller"
              readonly
              density="compact"
              variant="outlined"
              hide-details
              class="flex-grow-1"
            >
              <template v-if="tallerFiltro" #append-inner>
                <v-icon size="small" title="Quitar el filtro de taller" @click.stop="tallerFiltro = null">
                  mdi-close-circle
                </v-icon>
              </template>
            </v-text-field>
          </div>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-select
            v-model="filtros.idVendedor"
            :items="opcionesVendedor"
            item-title="texto"
            item-value="valor"
            label="Vendedor"
            :loading="cargandoVendedores"
            density="compact"
            variant="outlined"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="filtros.textoObservacion"
            label="Buscar en observaciones"
            maxlength="50"
            clearable
            density="compact"
            variant="outlined"
            hide-details
          />
        </v-col>
      </v-row>

      <v-row dense align="center" class="mt-2">
        <v-col cols="12" sm="4">
          <v-select
            v-model="filtros.campoOrdenar"
            :items="opcionesCampoOrdenar"
            item-title="texto"
            item-value="valor"
            label="Campo ordenar"
            density="compact"
            variant="outlined"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="4">
          <v-select
            v-model="filtros.orden"
            :items="opcionesOrden"
            item-title="texto"
            item-value="valor"
            label="Orden"
            density="compact"
            variant="outlined"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="4">
          <v-btn color="primary" variant="tonal" block :loading="cargando" @click="consultar">
            Consultar
          </v-btn>
        </v-col>
      </v-row>

      <div class="text-caption text-medium-emphasis mt-2">
        El rango de fechas (sobre la fecha de creación) es obligatorio y no puede superar los 94 días.
        <template v-if="filtros.campoOrdenar === 4">
          Ordenando por fecha de compromiso no salen los préstamos que no tienen esa fecha.
        </template>
      </div>
    </v-card>

    <v-card class="pa-4 mb-4" elevation="1">
      <div v-if="cargando" class="d-flex justify-center py-2">
        <v-progress-circular indeterminate color="primary" size="24" />
      </div>
      <div v-else class="d-flex flex-wrap ga-8 align-center">
        <div>
          <div class="text-caption text-medium-emphasis">Préstamos</div>
          <div class="text-subtitle-1 font-weight-medium">{{ cantData }}</div>
        </div>
        <div>
          <div class="text-caption text-medium-emphasis">Suma valor préstamo</div>
          <div class="text-subtitle-1 font-weight-medium">{{ formatearMoneda(sumas.valorPrestamo) }}</div>
        </div>
        <div>
          <div class="text-caption text-medium-emphasis">Suma valor pagado</div>
          <div class="text-subtitle-1 font-weight-medium text-success">
            {{ formatearMoneda(sumas.valorPagado) }}
          </div>
        </div>
      </div>
    </v-card>

    <v-card elevation="1">
      <div style="overflow-x: auto;">
        <v-table class="tabla-listado" density="compact">
          <thead>
            <tr>
              <th>N.º</th>
              <th>Fecha</th>
              <th>Tipo</th>
              <th>Taller</th>
              <th>Artículo</th>
              <th class="text-end">Cantidad</th>
              <th class="text-end">Valor préstamo</th>
              <th class="text-end">Pagado</th>
              <th>Compromiso</th>
              <th>Vendedor</th>
              <th class="text-center">Estado</th>
              <th class="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="cargando">
              <td colspan="12" class="text-center py-6">
                <v-progress-circular indeterminate color="primary" />
              </td>
            </tr>
            <tr v-else-if="!prestamos.length">
              <td colspan="12" class="text-center py-6 text-medium-emphasis">
                No hay registros para mostrar
              </td>
            </tr>
            <template v-else>
              <tr v-for="prestamo in prestamos" :key="prestamo.presId">
                <td>{{ prestamo.presId }}</td>
                <td class="text-no-wrap">{{ formatearFechaHora(prestamo.presFecCreacion) }}</td>
                <td>
                  <v-chip :color="infoTipo(prestamo.presTipo).color" size="small" variant="tonal">
                    {{ infoTipo(prestamo.presTipo).texto }}
                  </v-chip>
                </td>
                <td>{{ prestamo.presTerceroNombre || '-' }}</td>
                <td>
                  {{ prestamo.presArticuloNombre || '-' }}
                  <div class="text-caption text-medium-emphasis">{{ prestamo.presBodegaNombre }}</div>
                </td>
                <td class="text-end">
                  {{ formatearCantidad(prestamo.presCantidadPrestada) }}
                  <div v-if="Number(prestamo.presCantidadDevuelta) > 0" class="text-caption text-medium-emphasis">
                    Devuelto: {{ formatearCantidad(prestamo.presCantidadDevuelta) }}
                  </div>
                </td>
                <td class="text-end">{{ formatearMoneda(prestamo.presValorPrestamo) }}</td>
                <td class="text-end">{{ formatearMoneda(prestamo.presValorPagado) }}</td>
                <td class="text-no-wrap">{{ formatearFechaCorta(prestamo.presFechaCompromiso) }}</td>
                <td>{{ prestamo.presVendedorNombre || '-' }}</td>
                <td class="text-center">
                  <v-chip :color="infoEstado(prestamo.presEstado).color" size="small" variant="tonal">
                    {{ infoEstado(prestamo.presEstado).texto }}
                  </v-chip>
                </td>
                <td class="text-center text-no-wrap">
                  <v-btn icon="mdi-eye" size="small" variant="text" title="Ver el detalle" @click="verDetalle(prestamo)" />
                  <v-btn icon="mdi-pencil" size="small" variant="text" title="Editar" @click="editar(prestamo)" />
                  <v-btn
                    icon="mdi-cancel"
                    size="small"
                    variant="text"
                    color="error"
                    :disabled="prestamo.presEstado === 'ANULADO'"
                    :title="prestamo.presEstado === 'ANULADO' ? 'Ya está anulado' : 'Anular'"
                    @click="anular(prestamo)"
                  />
                </td>
              </tr>
            </template>
          </tbody>
        </v-table>
      </div>

      <div class="d-flex align-center justify-center pa-4 ga-4">
        <v-btn v-if="pagina > 1" variant="outlined" :disabled="cargando" @click="buscar(pagina - 1)">
          Anterior
        </v-btn>
        <span>Página {{ pagina }} de {{ totalPaginas }}</span>
        <v-btn v-if="pagina < totalPaginas" variant="outlined" :disabled="cargando" @click="buscar(pagina + 1)">
          Siguiente
        </v-btn>
      </div>
    </v-card>

    <TercerosSeleccionar
      v-model="dialogTaller"
      :id-empresa="idEmpresa"
      @seleccionar="tallerFiltro = $event"
    />

    <PrestamoEditarDialog
      v-model="dialogEditar"
      :id-empresa="prestamoEditar?.presEmp || idEmpresa"
      :prestamo="prestamoEditar"
      @guardado="reemplazarFila"
    />
  </v-container>
</template>

<script>
import Swal from 'sweetalert2'
import prestamoService from '@/services/prestamoService'
import TercerosSeleccionar from '@/components/common/TercerosSeleccionar.vue'
import PrestamoEditarDialog from './PrestamoEditarDialog.vue'
import { useAuthStore } from '@/stores/auth'
import { useCatalogosStore } from '@/stores/catalogos'
import {
  TIPOS_PRESTAMO,
  ESTADOS_PRESTAMO,
  infoTipo,
  infoEstado,
  formatearMoneda,
  formatearCantidad,
  formatearFechaCorta,
  formatearFechaHora,
  aFechaIso,
  mensajeError,
  anularPrestamo
} from './prestamosComun'

function diasInclusivos(fechaInicio, fechaFin) {
  const convertir = (valor) => {
    const [anio, mes, dia] = valor.split('-').map(Number)
    return Date.UTC(anio, mes - 1, dia)
  }
  return Math.floor((convertir(fechaFin) - convertir(fechaInicio)) / 86400000) + 1
}

export default {
  name: 'PrestamosList',

  components: { TercerosSeleccionar, PrestamoEditarDialog },

  data() {
    const hoy = new Date()
    return {
      cargando: false,
      actualizando: false,
      prestamos: [],
      cantData: 0,
      sumas: { valorPrestamo: 0, valorPagado: 0 },
      pagina: 1,
      dialogTaller: false,
      tallerFiltro: null,
      dialogEditar: false,
      prestamoEditar: null,
      vendedoresActivos: [],
      cargandoVendedores: false,
      filtros: {
        fechaInicio: aFechaIso(new Date(hoy.getFullYear(), hoy.getMonth(), 1)),
        fechaFin: aFechaIso(hoy),
        tipoFiltro: 'TODOS',
        estadoFiltro: 'TODOS',
        idVendedor: 0,
        textoObservacion: '',
        campoOrdenar: 1,
        orden: 'DESC'
      },
      opcionesTipo: [{ valor: 'TODOS', texto: 'Todos' }, ...TIPOS_PRESTAMO],
      opcionesEstado: [{ valor: 'TODOS', texto: 'Todos' }, ...ESTADOS_PRESTAMO],
      opcionesCampoOrdenar: [
        { valor: 1, texto: 'Fecha de creación' },
        { valor: 2, texto: 'Taller' },
        { valor: 3, texto: 'Artículo' },
        { valor: 4, texto: 'Fecha de compromiso' }
      ],
      opcionesOrden: [
        { valor: 'ASC', texto: 'Ascendente' },
        { valor: 'DESC', texto: 'Descendente' }
      ]
    }
  },

  computed: {
    authStore() {
      return useAuthStore()
    },
    catalogosStore() {
      return useCatalogosStore()
    },
    idEmpresa() {
      return this.authStore.empresaSeleccionada
    },
    totalPaginas() {
      return Math.max(1, Math.ceil(this.cantData / 50))
    },
    opcionesVendedor() {
      return [
        { valor: 0, texto: 'Todos' },
        { valor: -1, texto: 'Sin vendedor' },
        ...this.vendedoresActivos.map((v) => ({ valor: v.vdrId, texto: v.vdrNombre }))
      ]
    }
  },

  watch: {
    idEmpresa() {
      // taller y vendedor son de la empresa anterior
      this.tallerFiltro = null
      this.filtros.idVendedor = 0
      this.cargarVendedores()
      this.consultar()
    }
  },

  created() {
    this.cargarVendedores()
    this.consultar()
  },

  methods: {
    infoTipo,
    infoEstado,
    formatearMoneda,
    formatearCantidad,
    formatearFechaCorta,
    formatearFechaHora,

    async cargarVendedores() {
      if (!this.idEmpresa) {
        this.vendedoresActivos = []
        return
      }
      this.cargandoVendedores = true
      try {
        this.vendedoresActivos = await this.catalogosStore.getVendedores(this.idEmpresa)
      } catch (error) {
        Swal.fire('Error', mensajeError(error, 'No se pudo consultar los vendedores'), 'error')
      } finally {
        this.cargandoVendedores = false
      }
    },

    abrirDialogTaller() {
      if (!this.idEmpresa) {
        Swal.fire('Atención', 'Seleccione una empresa en la barra superior', 'warning')
        return
      }
      this.dialogTaller = true
    },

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

      const texto = String(this.filtros.textoObservacion || '').trim()
      const payload = {
        idEmpresa: Number(this.idEmpresa),
        campoOrdenar: this.filtros.campoOrdenar,
        orden: this.filtros.orden,
        pagina,
        fechaInicio,
        fechaFin,
        estadoFiltro: this.filtros.estadoFiltro,
        tipoFiltro: this.filtros.tipoFiltro,
        idTercero: this.tallerFiltro ? Number(this.tallerFiltro.Id) : 0,
        idVendedor: Number(this.filtros.idVendedor) || 0,
        textoObservacion: texto ? texto.slice(0, 50) : null
      }

      this.cargando = true
      try {
        const { data } = await prestamoService.getAll(payload)
        this.prestamos = data.data || []
        this.cantData = data.cantData || 0
        this.sumas = {
          valorPrestamo: data.sumas?.valorPrestamo || 0,
          valorPagado: data.sumas?.valorPagado || 0
        }
        // si se pidio una pagina mayor a la ultima, el servidor devuelve la ultima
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

    async actualizarVencidos() {
      if (this.actualizando) return
      const idEmpresa = Number(this.idEmpresa)
      if (!Number.isInteger(idEmpresa) || idEmpresa <= 0) {
        Swal.fire('Atención', 'Seleccione una empresa en la barra superior', 'warning')
        return
      }

      this.actualizando = true
      try {
        const { data } = await prestamoService.actualizarVencidos({ idEmpresa })
        const cantidad = Number(data?.data?.cantVencidos) || 0
        await Swal.fire(
          'Actualizado',
          cantidad
            ? `${cantidad} préstamo(s) pasaron a VENCIDO.`
            : 'No hay préstamos nuevos por vencer.',
          'success'
        )
        this.buscar(this.pagina)
      } catch (error) {
        const mensaje = error.response?.status >= 500
          ? 'Error al actualizar los préstamos vencidos'
          : mensajeError(error, 'No se pudieron actualizar los préstamos vencidos')
        Swal.fire('Error', mensaje, 'error')
      } finally {
        this.actualizando = false
      }
    },

    irANuevo() {
      this.$router.push({ name: 'PrestamosNuevo' })
    },

    editar(prestamo) {
      this.prestamoEditar = prestamo
      this.dialogEditar = true
    },

    async anular(prestamo) {
      const actualizado = await anularPrestamo(prestamo.presEmp || this.idEmpresa, prestamo)
      if (actualizado) this.reemplazarFila(actualizado)
    },

    // Se reemplaza la fila en su sitio (sin reconsultar) para no perder la pagina.
    // Las sumas del encabezado se recalculan en la siguiente consulta.
    reemplazarFila(actualizado) {
      if (!actualizado) {
        this.buscar(this.pagina)
        return
      }
      const indice = this.prestamos.findIndex((p) => p.presId === actualizado.presId)
      if (indice !== -1) this.prestamos.splice(indice, 1, { ...this.prestamos[indice], ...actualizado })
    },

    verDetalle(prestamo) {
      this.$router.push({
        name: 'PrestamosDetalle',
        params: { EmpId: prestamo.presEmp, PresId: prestamo.presId }
      })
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

.tabla-listado :deep(.v-table__wrapper > table > thead > tr > th:first-child) {
  border-top-left-radius: 4px;
}

.tabla-listado :deep(.v-table__wrapper > table > thead > tr > th:last-child) {
  border-top-right-radius: 4px;
}

.tabla-listado :deep(.v-table__wrapper > table > tbody > tr:hover > td) {
  background-color: rgba(var(--v-theme-primary), 0.06);
}
</style>
