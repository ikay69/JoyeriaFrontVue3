<template>
  <v-dialog v-model="dialogVisible" max-width="560" :persistent="guardando">
    <v-card>
      <v-card-title class="d-flex align-center justify-space-between">
        <span>Editar préstamo {{ prestamo ? `N.º ${prestamo.presId}` : '' }}</span>
        <v-btn icon="mdi-close" variant="text" :disabled="guardando" @click="cerrar" />
      </v-card-title>

      <v-divider />

      <v-card-text v-if="prestamo" class="pt-4">
        <div class="text-body-2 text-medium-emphasis mb-4">
          {{ prestamo.presTerceroNombre || '-' }} · {{ prestamo.presArticuloNombre || '-' }}
        </div>

        <v-form ref="form" @submit.prevent="guardar">
          <v-select
            v-model="estado"
            :items="ESTADOS_PRESTAMO"
            item-title="texto"
            item-value="valor"
            label="Estado"
            variant="outlined"
            density="comfortable"
            class="mb-2"
          />
          <v-alert
            v-if="estado === 'ANULADO' && prestamo.presEstado !== 'ANULADO'"
            type="warning"
            variant="tonal"
            density="compact"
            class="mb-4"
          >
            Anular no devuelve la mercancía ni revierte la caja: solo cambia el estado.
          </v-alert>

          <v-text-field
            v-model="valorPrestamo"
            label="Valor del préstamo"
            type="number"
            min="0"
            step="0.01"
            prefix="$"
            hint="Vacío = 0"
            persistent-hint
            :rules="[reglaValor]"
            variant="outlined"
            density="comfortable"
            class="mb-2"
          />

          <v-text-field
            v-model="fechaCompromiso"
            label="Fecha de compromiso"
            type="date"
            clearable
            hint="Vacía = sin fecha. Una fecha nueva no puede ser anterior a hoy."
            persistent-hint
            :rules="[reglaFecha]"
            variant="outlined"
            density="comfortable"
            class="mb-2"
          />

          <v-textarea
            v-model="observaciones"
            label="Observaciones"
            maxlength="300"
            counter="300"
            rows="2"
            auto-grow
            variant="outlined"
            density="comfortable"
          />
        </v-form>
      </v-card-text>

      <v-card-actions class="px-6 pb-4">
        <v-spacer />
        <v-btn variant="outlined" :disabled="guardando" @click="cerrar">Cancelar</v-btn>
        <v-btn color="primary" prepend-icon="mdi-content-save" :loading="guardando" @click="guardar">
          Guardar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import Swal from 'sweetalert2'
import prestamoService from '@/services/prestamoService'
import { ESTADOS_PRESTAMO, aFechaIso, mensajeError, payloadActualizar } from './prestamosComun'

const MAXIMO = 9999999999.99

const vacio = (valor) => valor === null || valor === undefined || String(valor).trim() === ''

// /updateprestamo: solo Estado, ValorPrestamo, FechaCompromiso y Observaciones.
export default {
  name: 'PrestamoEditarDialog',

  props: {
    modelValue: { type: Boolean, default: false },
    idEmpresa: { type: [Number, String], required: true },
    // fila pres* del prestamo (de getallprestamo o getidprestamo)
    prestamo: { type: Object, default: null }
  },

  emits: ['update:modelValue', 'guardado'],

  data() {
    return {
      ESTADOS_PRESTAMO,
      guardando: false,
      estado: 'VIGENTE',
      valorPrestamo: '',
      fechaCompromiso: null,
      observaciones: ''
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
    fechaOriginal() {
      return this.prestamo?.presFechaCompromiso ? String(this.prestamo.presFechaCompromiso).slice(0, 10) : null
    }
  },

  watch: {
    modelValue(visible) {
      if (visible) this.cargarValores()
    }
  },

  methods: {
    cargarValores() {
      const p = this.prestamo || {}
      this.estado = p.presEstado || 'VIGENTE'
      this.valorPrestamo = p.presValorPrestamo == null ? '' : String(Number(p.presValorPrestamo))
      this.fechaCompromiso = this.fechaOriginal
      this.observaciones = p.presObservaciones || ''
      this.$nextTick(() => this.$refs.form?.resetValidation())
    },

    reglaValor(valor) {
      if (vacio(valor)) return true
      const numero = Number(valor)
      if (!Number.isFinite(numero) || numero < 0) return 'No puede ser negativo'
      const texto = String(valor).trim()
      const punto = texto.indexOf('.')
      if (punto !== -1 && texto.length - punto - 1 > 2) return 'Máximo 2 decimales'
      if (numero > MAXIMO) return 'Excede el máximo permitido'
      return true
    },

    // El backend solo exige hoy o futura si la fecha cambia (asi se edita un prestamo ya vencido)
    reglaFecha(valor) {
      if (!valor) return true
      if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return 'Fecha inválida'
      if (valor === this.fechaOriginal) return true
      return valor >= aFechaIso(new Date()) || 'No puede ser anterior a hoy'
    },

    async guardar() {
      if (this.guardando || !this.prestamo) return
      const { valid } = await this.$refs.form.validate()
      if (!valid) return

      if (this.estado === 'ANULADO' && this.prestamo.presEstado !== 'ANULADO') {
        const { isConfirmed } = await Swal.fire({
          title: '¿Anular el préstamo?',
          text: 'No se devuelve la mercancía ni se revierte la caja: solo cambia el estado.',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Sí, anular',
          cancelButtonText: 'Cancelar'
        })
        if (!isConfirmed) return
      }

      const payload = payloadActualizar(this.idEmpresa, this.prestamo, {
        Estado: this.estado,
        ValorPrestamo: vacio(this.valorPrestamo) ? null : Number(this.valorPrestamo),
        FechaCompromiso: this.fechaCompromiso || null,
        Observaciones: String(this.observaciones || '').trim() || null
      })

      this.guardando = true
      try {
        const { data } = await prestamoService.update(payload)
        this.$emit('guardado', data?.data || null)
        this.cerrar()
        Swal.fire('Éxito', 'Préstamo actualizado', 'success')
      } catch (error) {
        const mensaje = error.response?.status >= 500
          ? 'Error al actualizar el préstamo'
          : mensajeError(error, 'No se pudo actualizar el préstamo')
        Swal.fire('Error', mensaje, 'error')
      } finally {
        this.guardando = false
      }
    },

    cerrar() {
      this.dialogVisible = false
    }
  }
}
</script>
