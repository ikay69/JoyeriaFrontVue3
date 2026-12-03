<template>
  <v-dialog v-model="dialogVisible" max-width="520" persistent>
    <v-card>
      <v-card-title class="d-flex align-center justify-space-between">
        <span>Anular empeño</span>
        <v-btn icon="mdi-close" variant="text" :disabled="guardando" @click="cerrar" />
      </v-card-title>

      <v-divider />

      <v-card-text class="pt-4">
        <div v-if="empeno" class="text-body-2 mb-3">
          Contrato {{ empeno.empCodigoContrato || '-' }} · {{ empeno.empTerceroNombre || '-' }}
        </div>

        <v-alert type="error" variant="tonal" density="compact" class="mb-4">
          Solo para empeños registrados por error. Las joyas en custodia salen del inventario de
          garantía, se borran los períodos pendientes y el contrato queda ANULADO. La operación es
          irreversible.
        </v-alert>

        <v-form ref="form" @submit.prevent="guardar">
          <v-textarea
            v-model="motivoAnulacion"
            label="Motivo de anulación"
            :rules="[reglas.motivo]"
            counter="255"
            maxlength="255"
            rows="3"
            auto-grow
            variant="outlined"
            density="comfortable"
          />

          <div class="text-subtitle-2 mb-1 mt-2">Devolución al cliente (opcional)</div>
          <div class="text-caption text-medium-emphasis mb-3">
            Cada monto genera una entrada en caja (DEVOLUCION_EMPENO). Déjelo vacío si no aplica.
          </div>

          <v-text-field
            v-model="montoEfectivo"
            label="Monto en efectivo"
            type="number"
            min="0.01"
            step="0.01"
            :rules="[reglas.monto]"
            clearable
            variant="outlined"
            density="comfortable"
          />
          <v-text-field
            v-model="montoTransaccion"
            label="Monto por transacción"
            type="number"
            min="0.01"
            step="0.01"
            :rules="[reglas.monto]"
            clearable
            variant="outlined"
            density="comfortable"
          />

          <div v-if="empeno" class="text-caption text-medium-emphasis">
            Monto inicial del contrato: {{ formatearMoneda(empeno.empMontoInicial) }}
          </div>
        </v-form>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="outlined" :disabled="guardando" @click="cerrar">Cancelar</v-btn>
        <v-btn color="error" :loading="guardando" :disabled="guardando" @click="guardar">
          Anular
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import Swal from 'sweetalert2'
import empenoService from '@/services/empenoService'

const vacio = (valor) => valor === '' || valor === null || valor === undefined

export default {
  name: 'EmpenoAnularDialog',

  props: {
    modelValue: { type: Boolean, default: false },
    idEmpresa: { type: [Number, String], default: null },
    empeno: { type: Object, default: null }
  },

  emits: ['update:modelValue', 'guardado'],

  data() {
    return {
      motivoAnulacion: '',
      montoEfectivo: '',
      montoTransaccion: '',
      guardando: false,
      reglas: {
        motivo: (valor) => {
          const texto = String(valor ?? '').trim()
          if (!texto) return 'El motivo es obligatorio'
          if (texto.length < 5) return 'Mínimo 5 caracteres'
          if (texto.length > 255) return 'Máximo 255 caracteres'
          return true
        },
        monto: (valor) => {
          if (vacio(valor)) return true
          const numero = Number(valor)
          if (!Number.isFinite(numero) || numero <= 0) return 'Debe ser mayor a cero'
          if (numero > 9999999999.99) return 'Excede el máximo permitido'
          if (Math.abs(numero - Number(numero.toFixed(2))) > 0.0000001) return 'Máximo dos decimales'
          return true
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
    }
  },

  watch: {
    modelValue(visible) {
      if (visible) {
        this.motivoAnulacion = ''
        this.montoEfectivo = ''
        this.montoTransaccion = ''
        this.$nextTick(() => this.$refs.form?.resetValidation())
      }
    }
  },

  methods: {
    cerrar() {
      this.dialogVisible = false
    },

    async guardar() {
      if (this.guardando || !this.empeno) return

      const { valid } = await this.$refs.form.validate()
      if (!valid) return

      const efectivo = vacio(this.montoEfectivo) ? null : Number(this.montoEfectivo)
      const transaccion = vacio(this.montoTransaccion) ? null : Number(this.montoTransaccion)
      const totalDevuelto = (efectivo || 0) + (transaccion || 0)

      const confirmacion = await Swal.fire({
        title: '¿Anular el empeño?',
        html: [
          `Contrato ${this.empeno.empCodigoContrato || '-'}`,
          `Devolución al cliente: ${totalDevuelto ? this.formatearMoneda(totalDevuelto) : 'ninguna'}`,
          '<b>Esta operación es irreversible.</b>'
        ].join('<br>'),
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        confirmButtonText: 'Sí, anular',
        cancelButtonText: 'Cancelar'
      })
      if (!confirmacion.isConfirmed) return

      const payload = {
        idEmpresa: Number(this.idEmpresa),
        idEmpeno: Number(this.empeno.empId),
        MotivoAnulacion: String(this.motivoAnulacion).trim(),
        montoEfectivo: efectivo,
        montoTransaccion: transaccion
      }

      this.guardando = true
      try {
        const { data } = await empenoService.anular(payload)
        await Swal.fire({
          title: data?.msg || 'Empeño anulado',
          icon: 'success',
          html: [
            `Artículos anulados: ${data?.articulosAnulados ?? 0}`,
            `Períodos borrados: ${data?.periodosBorrados ?? 0}`,
            `Movimientos de caja: ${data?.movimientosCaja ?? 0}`
          ].join('<br>')
        })
        this.$emit('guardado')
        this.cerrar()
      } catch (error) {
        const respuesta = error.response?.data
        const mensaje = respuesta?.msg || respuesta?.errors?.[0]?.msg || 'Ocurrió un error al anular el empeño'
        await Swal.fire('Error', mensaje, 'error')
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
