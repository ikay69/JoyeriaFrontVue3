<template>
  <v-dialog v-model="dialogVisible" max-width="1100" scrollable>
    <v-card>
      <v-card-title class="d-flex align-center justify-space-between">
        <span>Seleccionar artículo a prestar</span>
        <v-btn icon="mdi-close" variant="text" @click="cerrar" />
      </v-card-title>

      <v-divider />

      <v-card-text class="pt-4">
        <!-- /getprestararticulo trae UNA FILA POR BODEGA de la bolsa DISPONIBLE: elegir la fila fija
             articulo y bodega de donde sale el prestamo. -->
        <v-row dense align="center" class="mb-1">
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="filtros.textoFiltro"
              label="Buscar"
              maxlength="150"
              :disabled="filtros.campoOrdenar === 4"
              :hint="filtros.campoOrdenar === 4 ? 'No aplica al ordenar por fecha de creación' : ''"
              persistent-hint
              clearable
              density="compact"
              variant="outlined"
              hide-details="auto"
              @keyup.enter="consultar"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-select
              v-model="filtros.idBodega"
              :items="opcionesBodega"
              item-title="Nombre"
              item-value="Id"
              label="Bodega"
              density="compact"
              variant="outlined"
              hide-details
              @update:model-value="consultar"
            />
          </v-col>
        </v-row>

        <v-row dense align="center" class="mb-2">
          <v-col cols="6" sm="4">
            <v-select
              v-model="filtros.campoOrdenar"
              :items="opcionesCampoOrdenar"
              item-title="texto"
              item-value="valor"
              label="Ordenar por"
              density="compact"
              variant="outlined"
              hide-details
            />
          </v-col>
          <v-col cols="6" sm="4">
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
            <v-btn color="primary" variant="tonal" block @click="consultar">
              Buscar
            </v-btn>
          </v-col>
        </v-row>

        <div style="overflow-x: auto;">
          <v-table density="compact">
            <thead>
              <tr>
                <th class="text-center" style="width: 56px;">Sel.</th>
                <th>SKU</th>
                <th>Nombre</th>
                <th>Bodega</th>
                <th class="text-end">Disponible</th>
                <th class="text-end">Costo unitario</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="cargando">
                <td colspan="6" class="text-center py-6">
                  <v-progress-circular indeterminate color="primary" />
                </td>
              </tr>
              <tr v-else-if="!articulos.length">
                <td colspan="6" class="text-center py-6 text-medium-emphasis">
                  No hay registros para mostrar
                </td>
              </tr>
              <template v-else>
                <tr v-for="art in articulos" :key="claveFila(art)">
                  <td class="text-center">
                    <v-btn
                      icon="mdi-check-circle-outline"
                      color="success"
                      size="small"
                      variant="text"
                      :disabled="sinCosto(art)"
                      :title="sinCosto(art)
                        ? 'Este artículo no tiene costo registrado en la bodega: el préstamo se rechazaría'
                        : 'Seleccionar este artículo'"
                      @click="seleccionar(art)"
                    />
                  </td>
                  <td>{{ art.artSKU }}</td>
                  <td>
                    {{ art.artNombre || '-' }}
                    <div v-if="art.artPropiedades" class="text-caption text-medium-emphasis">
                      {{ art.artPropiedades }}
                    </div>
                  </td>
                  <td>{{ art.artBodegaNombre || '-' }}</td>
                  <td class="text-end">{{ formatearCantidad(art.artCantidadDisponible) }}</td>
                  <td class="text-end">
                    <!-- null a proposito desde el backend: la bolsa no tiene costo y hay que costearla -->
                    <span v-if="sinCosto(art)" class="text-warning">Sin costo</span>
                    <span v-else>{{ formatearMoneda(art.artCostoUnitario) }}</span>
                  </td>
                </tr>
              </template>
            </tbody>
          </v-table>
        </div>

        <div class="d-flex align-center justify-center pa-4 ga-4">
          <v-btn v-if="pagina > 1" variant="outlined" @click="irPagina(pagina - 1)">
            Anterior
          </v-btn>
          <span>Página {{ pagina }} de {{ totalPaginas }}</span>
          <v-btn v-if="pagina < totalPaginas" variant="outlined" @click="irPagina(pagina + 1)">
            Siguiente
          </v-btn>
        </div>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script>
import Swal from 'sweetalert2'
import articuloService from '@/services/articuloService'
import { useCatalogosStore } from '@/stores/catalogos'

export default {
  name: 'ArticulosPrestar',

  props: {
    // v-model: controla si el dialogo esta visible
    modelValue: { type: Boolean, default: false },
    idEmpresa: { type: [Number, String], required: true },
    // bodega con la que abre el filtro (la elegida en el prestamo); null/0 = todas
    idBodegaInicial: { type: [Number, String], default: null }
  },

  emits: ['update:modelValue', 'seleccionar'],

  data() {
    return {
      cargando: false,
      articulos: [],
      cantData: 0,
      pagina: 1,
      bodegas: [],
      filtros: {
        textoFiltro: '',
        idBodega: 0, // 0: todas las bodegas activas
        campoOrdenar: 1, // 1:Nombre
        orden: 'ASC'
      },
      // Sin el 3 (Descripcion): /getprestararticulo lo rechaza con "Campo de orden invalido"
      opcionesCampoOrdenar: [
        { valor: 1, texto: 'Nombre' },
        { valor: 2, texto: 'SKU' },
        { valor: 4, texto: 'Fecha de creación' }
      ],
      opcionesOrden: [
        { valor: 'ASC', texto: 'Ascendente' },
        { valor: 'DESC', texto: 'Descendente' }
      ]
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
    },
    opcionesBodega() {
      return [{ Id: 0, Nombre: 'Todas' }, ...this.bodegas]
    }
  },

  watch: {
    modelValue(visible) {
      if (visible) {
        this.articulos = []
        this.cantData = 0
        this.filtros.idBodega = Number(this.idBodegaInicial) || 0
        this.cargarBodegas()
        this.consultar()
      }
    },
    // las bodegas son de la empresa: si cambia, el filtro elegido ya no sirve
    idEmpresa() {
      this.bodegas = []
      this.filtros.idBodega = 0
    }
  },

  methods: {
    async cargarBodegas() {
      try {
        this.bodegas = await useCatalogosStore().getBodegas(this.idEmpresa)
      } catch (error) {
        Swal.fire('Error', error.response?.data?.msg || 'No se pudo cargar la lista de bodegas', 'error')
      }
    },

    consultar() {
      this.buscar(1)
    },

    irPagina(pagina) {
      this.buscar(pagina)
    },

    async buscar(pagina) {
      if (!this.idEmpresa) {
        Swal.fire('Atención', 'No se indicó la empresa para buscar artículos', 'warning')
        return
      }

      this.cargando = true
      try {
        const { data } = await articuloService.getParaPrestar({
          idEmpresa: Number(this.idEmpresa),
          idBodega: Number(this.filtros.idBodega) || null,
          campoOrdenar: this.filtros.campoOrdenar,
          orden: this.filtros.orden,
          pagina,
          textoFiltro: (this.filtros.textoFiltro || '').trim() || null
        })
        this.articulos = data.data || []
        this.cantData = data.cantData || 0
        this.pagina = pagina
      } catch (error) {
        const respuesta = error.response?.data
        const mensaje = respuesta?.msg || respuesta?.errors?.[0]?.msg || 'No se pudo consultar los artículos'
        Swal.fire('Error', mensaje, 'error')
      } finally {
        this.cargando = false
      }
    },

    // el mismo articulo sale una vez por bodega
    claveFila(art) {
      return `${art.artId}-${art.artBodegaId}`
    },

    // el backend de prestamos rechaza un PRESTADO de una bolsa DISPONIBLE sin costo
    sinCosto(art) {
      return art.artCostoUnitario === null
    },

    seleccionar(art) {
      if (this.sinCosto(art)) return
      // se devuelve el registro completo de la fila (bodega, costo y cantidad disponible)
      this.$emit('seleccionar', { ...art })
      this.cerrar()
    },

    cerrar() {
      this.dialogVisible = false
    },

    formatearMoneda(valor) {
      const numero = Number(valor)
      if (valor === null || valor === undefined || valor === '' || !Number.isFinite(numero)) return '-'
      return `$ ${numero.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    },

    formatearCantidad(valor) {
      const numero = Number(valor)
      if (valor === null || valor === undefined || valor === '' || !Number.isFinite(numero)) return '-'
      return numero.toLocaleString('es-CO', { maximumFractionDigits: 4 })
    }
  }
}
</script>
