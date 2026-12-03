<template>
  <v-dialog v-model="dialogVisible" max-width="540" persistent>
    <v-card>
      <v-card-title class="d-flex align-center justify-space-between">
        <span>{{ config.titulo }}</span>
        <v-btn icon="mdi-close" variant="text" :disabled="guardando" @click="cerrar" />
      </v-card-title>

      <v-divider />

      <v-card-text class="pt-4">
        <div v-if="gasto" class="text-body-2 mb-3">
          Gasto #{{ gasto.gasId }} · {{ formatearMoneda(gasto.gasMonto) }} · {{ gasto.gasMetodoPago || '-' }}
        </div>

        <v-alert
          v-if="config.aviso"
          :type="config.tipoAviso"
          variant="tonal"
          density="compact"
          class="mb-4"
        >
          {{ config.aviso }}
          <div v-if="esCuotaCompra && (modo === 'anular' || modo === 'reactivar')" class="mt-1">
            {{ modo === 'anular'
              ? 'Este gasto es una cuota de compra: anularlo NO le devuelve la plata a la compra.'
              : 'Este gasto es una cuota de compra: reactivarlo NO vuelve a mover la cartera de la compra.' }}
          </div>
        </v-alert>

        <v-form ref="form" @submit.prevent="guardar">
          <template v-if="usaTipoYDescripcion">
            <v-select
              v-model="idTipoGasto"
              :items="opcionesTipoGasto"
              item-title="tipgasNombre"
              item-value="tipgasId"
              label="Tipo de gasto"
              :loading="cargandoTipos"
              :rules="[reglas.tipo]"
              variant="outlined"
              density="comfortable"
            />
            <v-textarea
              v-model="descripcion"
              label="Descripción"
              :rules="[reglas.descripcion]"
              counter="255"
              maxlength="255"
              rows="2"
              auto-grow
              variant="outlined"
              density="comfortable"
            />
            <div class="text-caption text-medium-emphasis">
              El monto, el método de pago y el origen no se pueden editar.
            </div>
          </template>

          <v-textarea
            v-if="usaMotivo"
            v-model="motivo"
            label="Motivo de anulación"
            :rules="[reglas.motivo]"
            counter="255"
            maxlength="255"
            rows="3"
            auto-grow
            variant="outlined"
            density="comfortable"
          />
        </v-form>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="outlined" :disabled="guardando" @click="cerrar">Cancelar</v-btn>
        <v-btn :color="config.colorBoton" :loading="guardando" :disabled="guardando" @click="guardar">
          {{ config.boton }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import Swal from 'sweetalert2'
import gastosService from '@/services/gastosService'
import tipoGastoService from '@/services/tipoGastoService'

// modo -> como se ve el dialogo y que Estado se manda a /actualizargasto
const MODOS = {
  editar: {
    titulo: 'Editar gasto',
    boton: 'Guardar cambios',
    colorBoton: 'primary',
    estado: true,
    aviso: '',
    tipoAviso: 'info'
  },
  anular: {
    titulo: 'Anular gasto',
    boton: 'Anular',
    colorBoton: 'error',
    estado: false,
    aviso: 'El movimiento de caja que generó el gasto sigue vigente (no se anula). Si hay que corregir la caja, registre un ajuste de caja aparte.',
    tipoAviso: 'warning'
  },
  motivo: {
    titulo: 'Editar motivo de anulación',
    boton: 'Guardar motivo',
    colorBoton: 'primary',
    estado: false,
    aviso: 'Solo cambia el motivo. La fecha y el usuario que anuló se conservan.',
    tipoAviso: 'info'
  },
  reactivar: {
    titulo: 'Reactivar gasto',
    boton: 'Reactivar',
    colorBoton: 'success',
    estado: true,
    aviso: 'El gasto vuelve a quedar activo y se borran el motivo, la fecha y el usuario de la anulación. NO se registra un nuevo movimiento de caja. Puede corregir el tipo y la descripción a la vez.',
    tipoAviso: 'warning'
  }
}

const textoValido = (valor) => {
  const texto = String(valor ?? '').trim()
  if (texto.length < 6) return 'Mínimo 6 caracteres'
  if (texto.length > 255) return 'Máximo 255 caracteres'
  return true
}

export default {
  name: 'GastoActualizarDialog',

  props: {
    modelValue: { type: Boolean, default: false },
    idEmpresa: { type: [Number, String], default: null },
    gasto: { type: Object, default: null },
    // 'editar' | 'anular' | 'motivo' | 'reactivar'
    modo: { type: String, default: 'editar' }
  },

  emits: ['update:modelValue', 'guardado'],

  data() {
    return {
      idTipoGasto: null,
      descripcion: '',
      motivo: '',
      tiposGasto: [],
      cargandoTipos: false,
      guardando: false,
      reglas: {
        tipo: (valor) => Boolean(valor) || 'Seleccione un tipo de gasto',
        descripcion: textoValido,
        motivo: (valor) => {
          const resultado = textoValido(valor)
          return resultado === true ? true : `El motivo es obligatorio: ${resultado.toLowerCase()}`
        }
      }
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

    config() {
      return MODOS[this.modo] || MODOS.editar
    },

    usaTipoYDescripcion() {
      return this.modo === 'editar' || this.modo === 'reactivar'
    },

    usaMotivo() {
      return this.modo === 'anular' || this.modo === 'motivo'
    },

    esCuotaCompra() {
      return this.gasto?.gasTipoOrigen === 'CUOTA_COMPRA'
    },

    // getActivas solo trae tipos activos: si el tipo actual del gasto esta inactivo se agrega
    // para que el select lo muestre (mandarlo sin cambiar no es un cambio, no se envia).
    opcionesTipoGasto() {
      const actualId = Number(this.gasto?.gasTipoGastoId)
      if (!actualId || this.tiposGasto.some((tipo) => Number(tipo.tipgasId) === actualId)) {
        return this.tiposGasto
      }
      return [
        { tipgasId: actualId, tipgasNombre: `${this.gasto.gasTipoGasto || actualId} (inactivo)` },
        ...this.tiposGasto
      ]
    }
  },

  watch: {
    modelValue(visible) {
      if (!visible) return
      this.idTipoGasto = this.gasto?.gasTipoGastoId != null ? Number(this.gasto.gasTipoGastoId) : null
      this.descripcion = this.gasto?.gasDescripcion || ''
      this.motivo = this.modo === 'motivo' ? this.gasto?.gasMotivoAnulacion || '' : ''
      this.$nextTick(() => this.$refs.form?.resetValidation())
      if (this.usaTipoYDescripcion && !this.tiposGasto.length) this.cargarTiposGasto()
    }
  },

  methods: {
    cerrar() {
      this.dialogVisible = false
    },

    async cargarTiposGasto() {
      this.cargandoTipos = true
      try {
        const { data } = await tipoGastoService.getActivas({ idEmpresa: Number(this.idEmpresa) })
        this.tiposGasto = data.data || data || []
      } catch (error) {
        const mensaje = error.response?.data?.msg || 'No se pudieron cargar los tipos de gasto'
        Swal.fire('Error', mensaje, 'error')
      } finally {
        this.cargandoTipos = false
      }
    },

    // Arma el body segun el modo. Devuelve null si no hay nada que mandar.
    armarPayload() {
      const payload = {
        idEmpresa: Number(this.idEmpresa),
        idGasto: Number(this.gasto.gasId),
        Estado: this.config.estado
      }

      if (this.usaMotivo) {
        const motivo = String(this.motivo).trim()
        if (this.modo === 'motivo' && motivo === String(this.gasto.gasMotivoAnulacion || '').trim()) {
          return null
        }
        payload.MotivoAnulacion = motivo
        return payload
      }

      // editar / reactivar: solo lo que cambio
      if (Number(this.idTipoGasto) !== Number(this.gasto.gasTipoGastoId)) {
        payload.idTipoGasto = Number(this.idTipoGasto)
      }
      const descripcion = String(this.descripcion).trim()
      if (descripcion !== String(this.gasto.gasDescripcion || '').trim()) {
        payload.Descripcion = descripcion
      }
      // reactivar sin cambios es valido; editar sin cambios no
      if (this.modo === 'editar' && payload.idTipoGasto === undefined && payload.Descripcion === undefined) {
        return null
      }
      return payload
    },

    async guardar() {
      if (this.guardando || !this.gasto) return

      const { valid } = await this.$refs.form.validate()
      if (!valid) return

      const payload = this.armarPayload()
      if (!payload) {
        Swal.fire('Atención', 'No hay cambios para aplicar', 'info')
        return
      }

      if (this.modo === 'anular' || this.modo === 'reactivar') {
        const confirmacion = await Swal.fire({
          title: this.modo === 'anular' ? '¿Anular este gasto?' : '¿Reactivar este gasto?',
          text: this.modo === 'anular'
            ? 'El movimiento de caja no se anula.'
            : 'No se registrará un nuevo movimiento de caja.',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: this.modo === 'anular' ? '#c62828' : undefined,
          confirmButtonText: this.modo === 'anular' ? 'Sí, anular' : 'Sí, reactivar',
          cancelButtonText: 'Cancelar'
        })
        if (!confirmacion.isConfirmed) return
      }

      this.guardando = true
      try {
        const { data } = await gastosService.actualizar(payload)
        await Swal.fire('Éxito', data?.msg || 'Gasto actualizado', 'success')
        this.$emit('guardado')
        this.cerrar()
      } catch (error) {
        const respuesta = error.response?.data
        const mensaje = respuesta?.msg || respuesta?.errors?.[0]?.msg ||
          (typeof respuesta?.data === 'string' ? respuesta.data : '') ||
          'Ocurrió un error al actualizar el gasto'
        await Swal.fire('Error', mensaje, 'error')
        // otro usuario lo cambio entre la lectura y la escritura: se recarga el detalle
        if (mensaje.includes('cambió de estado')) {
          this.$emit('guardado')
          this.cerrar()
        }
      } finally {
        this.guardando = false
      }
    },

    formatearMoneda(valor) {
      const numero = Number(valor)
      if (valor === null || valor === undefined || valor === '' || !Number.isFinite(numero)) return '-'
      return `$ ${numero.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    }
  }
}
</script>
