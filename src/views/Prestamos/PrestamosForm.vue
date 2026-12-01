<template>
  <v-container fluid class="pa-6">
    <div class="d-flex align-center ga-2 mb-4">
      <v-btn icon="mdi-arrow-left" variant="tonal" size="small" :disabled="guardando" @click="$router.back()" />
      <h1 class="text-h5">Nuevo préstamo</h1>
    </div>

    <v-card class="pa-6" elevation="1" max-width="960">
      <v-form ref="form" @submit.prevent="guardar">
        <div class="mb-1 text-subtitle-2">Tipo de préstamo</div>
        <v-btn-toggle
          v-model="tipo"
          mandatory
          color="primary"
          variant="outlined"
          divided
          class="mb-2 flex-wrap"
          @update:model-value="cambiarTipo"
        >
          <v-btn value="PRESTADO" prepend-icon="mdi-arrow-top-right">Le presto al taller</v-btn>
          <v-btn value="RECIBIDO" prepend-icon="mdi-arrow-bottom-left">El taller me presta</v-btn>
        </v-btn-toggle>
        <div class="text-caption text-medium-emphasis mb-4">
          <template v-if="tipo === 'PRESTADO'">
            La mercancía sale de la bolsa DISPONIBLE de la bodega y pasa a PRESTADO A TALLER. El costo
            se toma del inventario.
          </template>
          <template v-else>
            La mercancía entra a la bolsa RECIBIDO DE TALLER con el taller como propietario. El costo
            unitario es obligatorio.
          </template>
        </div>

        <div class="mb-1 text-subtitle-2">Taller</div>
        <div class="d-flex ga-2 mb-4">
          <v-btn icon="mdi-magnify" variant="tonal" title="Buscar taller" @click="abrirDialogTaller" />
          <v-text-field
            :model-value="tallerTexto"
            readonly
            placeholder="Seleccione el taller"
            :rules="[() => Boolean(taller) || 'Seleccione el taller']"
            hint="Si el tercero no tiene el rol Taller, se le asigna al guardar."
            persistent-hint
            variant="outlined"
            density="comfortable"
            class="flex-grow-1"
          />
        </div>

        <v-select
          v-model="idBodega"
          :items="bodegas"
          item-title="Nombre"
          item-value="Id"
          :label="tipo === 'PRESTADO' ? 'Bodega de donde sale' : 'Bodega a donde entra'"
          :loading="cargandoBodegas"
          :rules="[reglas.requerido]"
          variant="outlined"
          density="comfortable"
          class="mb-2"
        />

        <div class="mb-1 text-subtitle-2">Artículo</div>
        <div class="d-flex ga-2 mb-4">
          <v-btn icon="mdi-magnify" variant="tonal" title="Seleccionar un artículo existente" @click="abrirDialogArticulo" />
          <v-btn
            v-if="tipo === 'RECIBIDO'"
            icon="mdi-plus"
            variant="tonal"
            color="primary"
            title="Crear un artículo nuevo"
            @click="abrirArticuloNuevo"
          />
          <v-text-field
            :model-value="articuloTexto"
            readonly
            placeholder="Seleccione un artículo"
            :rules="[() => Boolean(articulo || articuloNuevo) || 'Seleccione un artículo']"
            variant="outlined"
            density="comfortable"
            class="flex-grow-1"
          >
            <template v-if="articuloNuevo" #append-inner>
              <v-chip size="small" color="primary" variant="tonal">Nuevo</v-chip>
            </template>
          </v-text-field>
        </div>

        <!-- Solo con articulo nuevo: el backend exige decidir si se puede vender -->
        <v-row v-if="articuloNuevo" dense class="mb-2">
          <v-col cols="12" sm="6">
            <v-switch
              v-model="vender"
              label="Se puede vender"
              color="primary"
              inset
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="precioVentaUnitario"
              :label="vender ? 'Precio de venta unitario' : 'Precio de venta unitario (opcional)'"
              type="number"
              min="0"
              step="0.01"
              prefix="$"
              :rules="[reglaPrecioVenta]"
              variant="outlined"
              density="comfortable"
            />
          </v-col>
        </v-row>

        <v-row dense>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="cantidad"
              label="Cantidad"
              type="number"
              min="0.0001"
              step="0.0001"
              hint="Hasta 4 decimales"
              :rules="[reglas.requerido, reglaCantidad, reglaDisponible]"
              variant="outlined"
              density="comfortable"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-if="tipo === 'RECIBIDO'"
              v-model="costoUnitario"
              label="Costo unitario"
              type="number"
              min="0.01"
              step="0.01"
              prefix="$"
              :rules="[reglas.requerido, reglaMayorQueCero]"
              variant="outlined"
              density="comfortable"
            />
            <v-text-field
              v-else
              model-value="Se toma del inventario"
              label="Costo unitario"
              readonly
              disabled
              variant="outlined"
              density="comfortable"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="valorPrestamo"
              label="Valor del préstamo (opcional)"
              type="number"
              min="0"
              step="0.01"
              prefix="$"
              hint="Valor de referencia para cobrar al taller. Vacío = 0"
              persistent-hint
              :rules="[reglaNoNegativo]"
              variant="outlined"
              density="comfortable"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="fechaCompromiso"
              label="Fecha de compromiso (opcional)"
              type="date"
              :min="hoy"
              clearable
              :rules="[reglaFechaCompromiso]"
              variant="outlined"
              density="comfortable"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-select
              v-model="idVendedor"
              :items="opcionesVendedor"
              item-title="texto"
              item-value="valor"
              label="Vendedor (opcional)"
              :loading="cargandoVendedores"
              variant="outlined"
              density="comfortable"
            />
          </v-col>
        </v-row>

        <v-textarea
          v-model="observaciones"
          label="Observaciones (opcional)"
          maxlength="300"
          counter="300"
          rows="2"
          auto-grow
          variant="outlined"
          density="comfortable"
        />

        <div class="d-flex justify-end ga-2 mt-4">
          <v-btn variant="outlined" :disabled="guardando" @click="$router.back()">Cancelar</v-btn>
          <v-btn color="primary" prepend-icon="mdi-content-save" :loading="guardando" :disabled="guardando" @click="guardar">
            Guardar
          </v-btn>
        </div>
      </v-form>
    </v-card>

    <TercerosSeleccionar v-model="dialogTaller" :id-empresa="idEmpresa" @seleccionar="taller = $event" />

    <!-- RECIBIDO: cualquier articulo activo. PRESTADO: solo lo que hay en la bolsa DISPONIBLE -->
    <ArticulosSeleccionar v-model="dialogArticulo" :id-empresa="idEmpresa" @seleccionar="seleccionarArticulo" />

    <ArticulosPrestar
      v-model="dialogArticuloPrestar"
      :id-empresa="idEmpresa"
      :id-bodega-inicial="idBodega"
      @seleccionar="seleccionarArticuloPrestar"
    />

    <ArticuloNuevoDialog
      v-if="idEmpresa"
      v-model="dialogArticuloNuevo"
      :id-empresa="idEmpresa"
      :valor-inicial="articuloNuevo"
      aviso="El artículo se crea al guardar el préstamo. Indique abajo si se puede vender y su precio."
      @guardar="onArticuloNuevoGuardado"
    />
  </v-container>
</template>

<script>
import Swal from 'sweetalert2'
import prestamoService from '@/services/prestamoService'
import TercerosSeleccionar from '@/components/common/TercerosSeleccionar.vue'
import ArticulosSeleccionar from '@/components/common/ArticulosSeleccionar.vue'
import ArticuloNuevoDialog from '@/views/Inventario/Articulos/ArticuloNuevoDialog.vue'
import ArticulosPrestar from '@/views/Inventario/Articulos/ArticulosPrestar.vue'
import { useAuthStore } from '@/stores/auth'
import { useCatalogosStore } from '@/stores/catalogos'
import { aFechaIso, mensajeError } from './prestamosComun'

const MAXIMO = 9999999999.99

const vacio = (valor) => valor === null || valor === undefined || String(valor).trim() === ''

// Cuenta decimales sobre el texto (Number() perderia "1.10000")
const decimales = (valor) => {
  const texto = String(valor).trim()
  const punto = texto.indexOf('.')
  return punto === -1 ? 0 : texto.length - punto - 1
}

export default {
  name: 'PrestamosForm',

  components: { TercerosSeleccionar, ArticulosSeleccionar, ArticuloNuevoDialog, ArticulosPrestar },

  data() {
    return {
      guardando: false,
      dialogTaller: false,
      dialogArticulo: false,
      dialogArticuloPrestar: false,
      dialogArticuloNuevo: false,
      bodegas: [],
      cargandoBodegas: false,
      vendedoresActivos: [],
      cargandoVendedores: false,

      tipo: 'PRESTADO',
      taller: null,
      idBodega: null,
      articulo: null,
      articuloNuevo: null,
      vender: false,
      precioVentaUnitario: '',
      cantidad: 1,
      costoUnitario: '',
      valorPrestamo: '',
      fechaCompromiso: null,
      idVendedor: null,
      observaciones: '',

      reglas: {
        requerido: (valor) => !vacio(valor) || 'Campo obligatorio'
      }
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
    hoy() {
      return aFechaIso(new Date())
    },
    tallerTexto() {
      if (!this.taller) return ''
      return [this.taller.identificacion, this.taller.Nombre].filter(Boolean).join(' ')
    },
    articuloTexto() {
      if (this.articuloNuevo) return this.articuloNuevo.Nombre
      if (!this.articulo) return ''
      return this.articulo.artSKU ? `${this.articulo.artNombre} (${this.articulo.artSKU})` : this.articulo.artNombre
    },
    opcionesVendedor() {
      return [
        { valor: null, texto: 'Sin vendedor' },
        ...this.vendedoresActivos.map((v) => ({ valor: v.vdrId, texto: v.vdrNombre }))
      ]
    }
  },

  watch: {
    // Taller, bodega, articulo y vendedor son de la empresa: al cambiarla se empieza de nuevo
    idEmpresa() {
      this.limpiar()
      this.cargarCatalogos()
    },
    // En PRESTADO el articulo se eligio de una bodega concreta: si cambia la bodega ya no aplica
    idBodega(nueva) {
      if (this.tipo === 'PRESTADO' && this.articulo?.artBodegaId && this.articulo.artBodegaId !== nueva) {
        this.articulo = null
      }
    }
  },

  created() {
    this.cargarCatalogos()
  },

  methods: {
    reglaCantidad(valor) {
      const numero = Number(valor)
      if (!Number.isFinite(numero) || numero <= 0) return 'Debe ser mayor que cero'
      if (decimales(valor) > 4) return 'Máximo 4 decimales'
      if (numero > MAXIMO) return 'Excede el máximo permitido'
      return true
    },

    // Solo en PRESTADO con articulo de ArticulosPrestar: no prestar mas de lo que hay en la bodega
    reglaDisponible(valor) {
      if (this.tipo !== 'PRESTADO' || !this.articulo || this.articulo.artCantidadDisponible == null) return true
      const disponible = Number(this.articulo.artCantidadDisponible)
      if (!Number.isFinite(disponible)) return true
      return Number(valor) <= disponible || `Solo hay ${disponible.toLocaleString('es-CO', { maximumFractionDigits: 4 })} disponible(s)`
    },

    reglaMayorQueCero(valor) {
      const numero = Number(valor)
      if (!Number.isFinite(numero) || numero <= 0) return 'Debe ser mayor que cero'
      if (decimales(valor) > 2) return 'Máximo 2 decimales'
      if (numero > MAXIMO) return 'Excede el máximo permitido'
      return true
    },

    reglaNoNegativo(valor) {
      if (vacio(valor)) return true
      const numero = Number(valor)
      if (!Number.isFinite(numero) || numero < 0) return 'No puede ser negativo'
      if (decimales(valor) > 2) return 'Máximo 2 decimales'
      if (numero > MAXIMO) return 'Excede el máximo permitido'
      return true
    },

    reglaPrecioVenta(valor) {
      if (this.vender) {
        if (vacio(valor)) return 'Obligatorio si se puede vender'
        return this.reglaMayorQueCero(valor)
      }
      return this.reglaNoNegativo(valor)
    },

    reglaFechaCompromiso(valor) {
      if (!valor) return true
      if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return 'Fecha inválida'
      return valor >= this.hoy || 'No puede ser anterior a hoy'
    },

    async cargarCatalogos() {
      const idEmpresa = Number(this.idEmpresa)
      if (!Number.isInteger(idEmpresa) || idEmpresa <= 0) {
        this.bodegas = []
        this.vendedoresActivos = []
        return
      }
      this.cargandoBodegas = true
      this.cargandoVendedores = true
      const [bodegas, vendedores] = await Promise.allSettled([
        this.catalogosStore.getBodegas(idEmpresa),
        this.catalogosStore.getVendedores(idEmpresa)
      ])
      this.cargandoBodegas = false
      this.cargandoVendedores = false

      if (bodegas.status === 'fulfilled') {
        this.bodegas = bodegas.value
        if (this.bodegas.length === 1) this.idBodega = this.bodegas[0].Id
      } else {
        Swal.fire('Error', mensajeError(bodegas.reason, 'No se pudo cargar la lista de bodegas'), 'error')
      }
      if (vendedores.status === 'fulfilled') {
        this.vendedoresActivos = vendedores.value
      }
    },

    // Cada tipo usa su propio selector de articulo (PRESTADO: bolsa DISPONIBLE de una bodega;
    // RECIBIDO: cualquier articulo o uno nuevo), asi que al cambiar de tipo se descarta el elegido.
    cambiarTipo() {
      this.articulo = null
      this.articuloNuevo = null
      this.vender = false
      this.precioVentaUnitario = ''
    },

    tieneEmpresa() {
      if (this.idEmpresa) return true
      Swal.fire('Atención', 'Seleccione una empresa en la barra superior', 'warning')
      return false
    },

    abrirDialogTaller() {
      if (this.tieneEmpresa()) this.dialogTaller = true
    },

    abrirDialogArticulo() {
      if (!this.tieneEmpresa()) return
      if (this.tipo === 'PRESTADO') this.dialogArticuloPrestar = true
      else this.dialogArticulo = true
    },

    abrirArticuloNuevo() {
      if (this.tieneEmpresa()) this.dialogArticuloNuevo = true
    },

    seleccionarArticulo(articulo) {
      this.articulo = articulo
      this.articuloNuevo = null
      this.vender = false
      this.precioVentaUnitario = ''
    },

    // La fila trae la bodega de donde sale: se fija en el formulario
    seleccionarArticuloPrestar(articulo) {
      this.articulo = articulo
      this.articuloNuevo = null
      this.idBodega = articulo.artBodegaId
    },

    onArticuloNuevoGuardado(articuloNuevo) {
      this.articuloNuevo = articuloNuevo
      this.articulo = null
    },

    armarArticuloNuevo() {
      const nuevo = this.articuloNuevo
      return {
        idProducto: Number(nuevo.idProducto),
        Nombre: String(nuevo.Nombre).trim(),
        Descripcion: nuevo.Descripcion ?? null,
        CantidadGramos: nuevo.CantidadGramos ?? null,
        Propiedades: (nuevo.Propiedades || []).map((propiedad) => ({
          idPropiedad: Number(propiedad.idPropiedad),
          idUnidadMedida: propiedad.idUnidadMedida == null ? null : Number(propiedad.idUnidadMedida),
          Valor: String(propiedad.Valor).trim()
        })),
        // booleano real: "true" como texto lo rechaza el backend
        Vender: Boolean(this.vender),
        PrecioVentaUnitario: vacio(this.precioVentaUnitario) ? null : Number(this.precioVentaUnitario)
      }
    },

    async guardar() {
      if (this.guardando) return
      if (!this.tieneEmpresa()) return

      const { valid } = await this.$refs.form.validate()
      if (!valid) return

      const payload = {
        idEmpresa: Number(this.idEmpresa),
        Tipo: this.tipo,
        idTercero: Number(this.taller.Id),
        idBodega: Number(this.idBodega),
        Cantidad: Number(this.cantidad),
        idVendedor: this.idVendedor === null ? null : Number(this.idVendedor),
        ValorPrestamo: vacio(this.valorPrestamo) ? null : Number(this.valorPrestamo),
        FechaCompromiso: this.fechaCompromiso || null,
        Observaciones: String(this.observaciones || '').trim() || null
      }
      if (this.articuloNuevo) payload.ArticuloNuevo = this.armarArticuloNuevo()
      else payload.idArticulo = Number(this.articulo.artId)
      // En PRESTADO el costo no se manda: lo pone el backend con el de la bolsa DISPONIBLE
      if (this.tipo === 'RECIBIDO') payload.CostoUnitario = Number(this.costoUnitario)

      this.guardando = true
      try {
        const { data } = await prestamoService.create(payload)
        const prestamo = data?.data
        await Swal.fire(
          'Éxito',
          prestamo?.presId ? `Préstamo N.º ${prestamo.presId} registrado` : 'Préstamo registrado',
          'success'
        )
        if (prestamo?.presId) {
          this.$router.replace({
            name: 'PrestamosDetalle',
            params: { EmpId: prestamo.presEmp || payload.idEmpresa, PresId: prestamo.presId }
          })
        } else {
          this.$router.replace({ name: 'Prestamos' })
        }
      } catch (error) {
        const mensaje = error.response?.status >= 500
          ? 'Error al registrar el préstamo'
          : mensajeError(error, 'Ocurrió un error al registrar el préstamo')
        Swal.fire('Error', mensaje, 'error')
      } finally {
        this.guardando = false
      }
    },

    limpiar() {
      this.tipo = 'PRESTADO'
      this.taller = null
      this.idBodega = null
      this.articulo = null
      this.articuloNuevo = null
      this.vender = false
      this.precioVentaUnitario = ''
      this.cantidad = 1
      this.costoUnitario = ''
      this.valorPrestamo = ''
      this.fechaCompromiso = null
      this.idVendedor = null
      this.observaciones = ''
      this.$refs.form?.resetValidation()
    }
  }
}
</script>
