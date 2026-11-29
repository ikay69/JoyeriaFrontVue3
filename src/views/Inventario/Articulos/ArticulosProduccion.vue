<template>
  <v-dialog v-model="dialogVisible" max-width="1200" scrollable>
    <v-card>
      <v-card-title class="d-flex align-center justify-space-between">
        <span>Seleccionar artículo a fundir</span>
        <v-btn icon="mdi-close" variant="text" @click="cerrar" />
      </v-card-title>

      <v-divider />

      <v-card-text class="pt-4">
        <!-- /getproduccionarticulo trae UNA FILA POR BOLSA: elegir la fila fija articulo, bodega,
             bolsa y propietario del consumo. -->
        <v-row dense align="center" class="mb-1">
          <v-col cols="12" sm="4">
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
          <v-col cols="6" sm="4">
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
          <v-col cols="6" sm="4">
            <v-select
              v-model="filtros.bolsa"
              :items="opcionesBolsa"
              item-title="texto"
              item-value="valor"
              label="Bolsa"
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
                <th>Bolsa</th>
                <th>Bodega</th>
                <th>Propietario</th>
                <th class="text-end">Disponible</th>
                <th class="text-end">Costo unitario</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="cargando">
                <td colspan="8" class="text-center py-6">
                  <v-progress-circular indeterminate color="primary" />
                </td>
              </tr>
              <tr v-else-if="!articulos.length">
                <td colspan="8" class="text-center py-6 text-medium-emphasis">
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
                      :disabled="sinCostoBloqueante(art)"
                      :title="sinCostoBloqueante(art)
                        ? 'Esta bolsa no tiene costo registrado: la orden se rechazaría'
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
                  <td>
                    <v-chip size="small" variant="tonal" :color="infoBolsa(art.artBolsa).color">
                      {{ infoBolsa(art.artBolsa).texto }}
                    </v-chip>
                  </td>
                  <td>{{ art.artBodegaNombre || '-' }}</td>
                  <td>{{ art.artPropietarioNombre || '-' }}</td>
                  <td class="text-end">{{ formatearCantidad(art.artCantidadDisponible) }}</td>
                  <td class="text-end">
                    <!-- RESERVADO no guarda costo: lo escribe el usuario en la orden -->
                    <span v-if="art.artBolsa === 'RESERVADO' && art.artCostoUnitario === null" class="text-medium-emphasis">
                      Lo indica usted
                    </span>
                    <!-- null a proposito desde el backend: la bolsa no tiene costo y hay que costearla -->
                    <span v-else-if="art.artCostoUnitario === null" class="text-warning">Sin costo</span>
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

const BOLSAS = [
  { valor: 'DISPONIBLE', texto: 'Disponible', color: 'success' },
  { valor: 'RECIBIDO_DE_TALLER', texto: 'Recibido de taller', color: 'indigo' },
  { valor: 'RESERVADO', texto: 'Reservado (cliente)', color: 'deep-orange' }
]

export default {
  name: 'ArticulosProduccion',

  props: {
    // v-model: controla si el dialogo esta visible
    modelValue: { type: Boolean, default: false },
    idEmpresa: { type: [Number, String], required: true }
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
        bolsa: '', // '': las tres bolsas
        campoOrdenar: 1, // 1:Nombre
        orden: 'ASC'
      },
      // Sin el 3 (Descripcion): /getproduccionarticulo lo rechaza con "Campo de orden invalido"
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
    },
    opcionesBolsa() {
      return [{ valor: '', texto: 'Todas' }, ...BOLSAS]
    }
  },

  watch: {
    modelValue(visible) {
      if (visible) {
        this.articulos = []
        this.cantData = 0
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
        const { data } = await articuloService.getParaProduccion({
          idEmpresa: Number(this.idEmpresa),
          idBodega: Number(this.filtros.idBodega) || null,
          bolsa: this.filtros.bolsa || null,
          idTercero: null,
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

    // el mismo articulo sale una vez por bodega/bolsa/propietario
    claveFila(art) {
      return `${art.artId}-${art.artBodegaId}-${art.artBolsa}-${art.artPropietarioId ?? 0}`
    },

    infoBolsa(valor) {
      return BOLSAS.find((b) => b.valor === valor) || { texto: valor || '-', color: 'grey' }
    },

    // Fuera de RESERVADO, una bolsa sin costo hace que /nuevaorden rechace la orden.
    sinCostoBloqueante(art) {
      return art.artBolsa !== 'RESERVADO' && art.artCostoUnitario === null
    },

    seleccionar(art) {
      if (this.sinCostoBloqueante(art)) return
      // se devuelve el registro completo de la fila (bodega, bolsa, propietario, costo y cantidad)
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
