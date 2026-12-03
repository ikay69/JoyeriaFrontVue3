<template>
  <v-container fluid class="pa-6">
    <div class="d-flex align-center ga-3 mb-4">
      <v-btn icon="mdi-arrow-left" variant="tonal" size="small" @click="$router.back()" />
      <div class="flex-grow-1">
        <h1 class="text-h5">
          Gasto {{ gasto ? '#' + gasto.gasId : '' }}
          <v-chip
            v-if="gasto"
            :color="esActivo ? 'success' : 'error'"
            size="small"
            variant="tonal"
            class="ml-2"
          >
            {{ esActivo ? 'Activo' : 'Anulado' }}
          </v-chip>
        </h1>
        <p class="text-body-2 text-medium-emphasis mb-0">
          Solo el tipo y la descripción son editables. El monto, el método de pago y el origen no se
          modifican: para corregirlos, anule el gasto y registre otro.
        </p>
      </div>
      <div v-if="gasto && esAdministrador" class="d-flex flex-wrap ga-2">
        <template v-if="esActivo">
          <v-btn variant="tonal" prepend-icon="mdi-pencil" @click="abrirDialogo('editar')">
            Editar
          </v-btn>
          <v-btn color="error" variant="flat" prepend-icon="mdi-cancel" @click="abrirDialogo('anular')">
            Anular gasto
          </v-btn>
        </template>
        <template v-else>
          <v-btn variant="tonal" prepend-icon="mdi-pencil" @click="abrirDialogo('motivo')">
            Editar motivo
          </v-btn>
          <v-btn color="success" variant="flat" prepend-icon="mdi-restore" @click="abrirDialogo('reactivar')">
            Reactivar
          </v-btn>
        </template>
      </div>
    </div>

    <div v-if="cargando" class="text-center py-12">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <template v-else-if="gasto">
      <v-card class="pa-6 mb-4" elevation="1">
        <div class="text-subtitle-2 mb-3">Datos del gasto</div>
        <v-row dense class="mb-1">
          <v-col cols="12" sm="3" class="text-caption text-medium-emphasis">fecha:</v-col>
          <v-col cols="12" sm="9" class="font-weight-medium">{{ formatearFechaHora(gasto.gasFecha) }}</v-col>
        </v-row>
        <v-row dense class="mb-1">
          <v-col cols="12" sm="3" class="text-caption text-medium-emphasis">tipo gasto:</v-col>
          <v-col cols="12" sm="9" class="font-weight-medium">{{ gasto.gasTipoGasto || '-' }}</v-col>
        </v-row>
        <v-row dense class="mb-1">
          <v-col cols="12" sm="3" class="text-caption text-medium-emphasis">monto:</v-col>
          <v-col cols="12" sm="9" class="font-weight-medium text-subtitle-1">{{ formatearMoneda(gasto.gasMonto) }}</v-col>
        </v-row>
        <v-row dense class="mb-1">
          <v-col cols="12" sm="3" class="text-caption text-medium-emphasis">metodo de pago:</v-col>
          <v-col cols="12" sm="9" class="font-weight-medium">{{ gasto.gasMetodoPago || '-' }}</v-col>
        </v-row>
        <v-row dense class="mb-1">
          <v-col cols="12" sm="3" class="text-caption text-medium-emphasis">descripcion:</v-col>
          <v-col cols="12" sm="9" class="font-weight-medium">{{ gasto.gasDescripcion || '-' }}</v-col>
        </v-row>
        <v-row dense>
          <v-col cols="12" sm="3" class="text-caption text-medium-emphasis">usuario:</v-col>
          <v-col cols="12" sm="9" class="font-weight-medium">{{ gasto.gasUsuario || '-' }}</v-col>
        </v-row>
      </v-card>

      <v-card v-if="gasto.gasTipoOrigen" class="pa-6 mb-4" elevation="1">
        <div class="text-subtitle-2 mb-3">Origen</div>
        <v-row dense class="mb-1">
          <v-col cols="12" sm="3" class="text-caption text-medium-emphasis">tipo de origen:</v-col>
          <v-col cols="12" sm="9" class="font-weight-medium">{{ gasto.gasTipoOrigen }}</v-col>
        </v-row>
        <v-row dense align="center">
          <v-col cols="12" sm="3" class="text-caption text-medium-emphasis">origen:</v-col>
          <v-col cols="12" :sm="origenEnlace ? 5 : 9" class="font-weight-medium">
            <template v-if="origenEnlace">
              {{ origenEnlace.etiqueta }} #{{ gasto.gasOrigenId || '-' }}
            </template>
            <template v-else>
              {{ gasto.gasOrigenId }} (id de origen)
            </template>
          </v-col>
          <v-col v-if="origenEnlace" cols="12" sm="4" class="text-sm-right">
            <v-btn
              variant="tonal"
              size="small"
              :prepend-icon="origenEnlace.icono"
              :disabled="!origenDisponible"
              :title="origenDisponible ? '' : origenEnlace.motivoNoDisponible"
              @click="irAlOrigen"
            >
              {{ origenEnlace.boton }}
            </v-btn>
          </v-col>
        </v-row>
      </v-card>

      <v-card v-if="!esActivo" class="pa-6" elevation="1">
        <div class="text-subtitle-2 mb-3">Anulación</div>
        <v-row dense>
          <v-col cols="12" sm="4" class="mb-2">
            <div class="text-caption text-medium-emphasis">Fecha de anulación</div>
            <div>{{ formatearFechaHora(gasto.gasFechaAnulacion) }}</div>
          </v-col>
          <v-col cols="12" sm="4" class="mb-2">
            <div class="text-caption text-medium-emphasis">Usuario que anuló</div>
            <div>{{ gasto.gasUsuarioAnulador || '-' }}</div>
          </v-col>
          <v-col cols="12" class="mb-2">
            <div class="text-caption text-medium-emphasis">Motivo de la anulación</div>
            <div>{{ gasto.gasMotivoAnulacion || '-' }}</div>
          </v-col>
        </v-row>
      </v-card>
    </template>

    <GastoActualizarDialog
      v-model="dialogActualizar"
      :id-empresa="idEmpresa"
      :gasto="gasto"
      :modo="modoDialogo"
      @guardado="cargar"
    />
  </v-container>
</template>

<script>
import Swal from 'sweetalert2'
import gastosService from '@/services/gastosService'
import { useAuthStore } from '@/stores/auth'
import GastoActualizarDialog from '@/views/Gastos/GastoActualizarDialog.vue'

const ORIGENES_CON_DETALLE = {
  CUOTA_COMPRA: {
    etiqueta: 'Compra',
    boton: 'Ver compra',
    icono: 'mdi-file-document-outline',
    ruta: 'CompraDetalle',
    parametro: 'ComId',
    motivoNoDisponible: 'No hay una compra de origen válida para abrir'
  },
  COMPRA: {
    etiqueta: 'Compra',
    boton: 'Ver compra',
    icono: 'mdi-file-document-outline',
    ruta: 'CompraDetalle',
    parametro: 'ComId',
    motivoNoDisponible: 'No hay una compra de origen válida para abrir'
  },
  VENTA: {
    etiqueta: 'Venta',
    boton: 'Ver venta',
    icono: 'mdi-cart-outline',
    ruta: 'VentasDetalle',
    parametro: 'VentaId',
    motivoNoDisponible: 'No hay una venta de origen válida para abrir'
  },
  PRODUCCION: {
    etiqueta: 'Orden de producción',
    boton: 'Ver orden de producción',
    icono: 'mdi-hammer-wrench',
    ruta: 'OrdenProduccionDetalle',
    parametro: 'OrdId',
    motivoNoDisponible: 'No hay una orden de producción de origen válida para abrir'
  },
  PRESTAMO: {
    etiqueta: 'Préstamo',
    boton: 'Ver préstamo',
    icono: 'mdi-swap-horizontal-bold',
    ruta: 'PrestamosDetalle',
    parametro: 'PresId',
    motivoNoDisponible: 'No hay un préstamo de origen válido para abrir'
  }
}

export default {
  name: 'GastosDetalle',

  components: { GastoActualizarDialog },

  data() {
    return {
      gasto: null,
      cargando: false,
      dialogActualizar: false,
      modoDialogo: 'editar'
    }
  },

  computed: {
    // /actualizargasto es SOLO ADMINISTRADOR (el VENDEDOR recibe 401)
    esAdministrador() {
      return useAuthStore().rol === 'ADMINISTRADOR'
    },

    idEmpresa() {
      return Number(this.$route.params.EmpId)
    },

    idGasto() {
      return Number(this.$route.params.GasId)
    },

    esActivo() {
      return this.gasto ? this.gasto.gasEstado === 1 : false
    },

    // Tipos de origen con pantalla de detalle propia
    origenEnlace() {
      return ORIGENES_CON_DETALLE[this.gasto?.gasTipoOrigen] || null
    },

    origenDisponible() {
      return Boolean(this.origenEnlace && Number(this.gasto.gasOrigenId) > 0)
    }
  },

  created() {
    this.cargar()
  },

  methods: {
    async cargar() {
      this.cargando = true
      try {
        const { data } = await gastosService.getById({
          idEmpresa: this.idEmpresa,
          idGasto: this.idGasto
        })
        this.gasto = data.data || null
      } catch (error) {
        const mensaje = error.response?.data?.msg || 'No se pudo cargar el detalle del gasto'
        await Swal.fire('Error', mensaje, 'error')
        this.$router.back()
      } finally {
        this.cargando = false
      }
    },

    irAlOrigen() {
      if (!this.origenDisponible) return

      this.$router.push({
        name: this.origenEnlace.ruta,
        params: {
          EmpId: this.idEmpresa,
          [this.origenEnlace.parametro]: Number(this.gasto.gasOrigenId)
        }
      })
    },

    // modo: 'editar' | 'anular' | 'motivo' | 'reactivar' (ver GastoActualizarDialog)
    abrirDialogo(modo) {
      this.modoDialogo = modo
      this.dialogActualizar = true
    },

    formatearMoneda(valor) {
      if (valor === null || valor === undefined || valor === '') return '-'
      const numero = Number(valor)
      if (Number.isNaN(numero)) return String(valor)
      return `$ ${numero.toLocaleString('es-CO', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`
    },

    formatearFechaHora(valor) {
      if (!valor) return '-'
      return new Date(valor).toLocaleString('es-CO')
    }
  }
}
</script>
