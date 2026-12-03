<template>
  <v-container fluid class="pa-6">
    <h1 class="text-h5 mb-4">Resumen de empeños</h1>

    <v-card class="pa-4 mb-4" elevation="1">
      <v-row dense align="center">
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="filtros.fechaInicio"
            type="date"
            max="9999-12-31"
            label="Fecha inicio"
            density="compact"
            variant="outlined"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="filtros.fechaFin"
            type="date"
            max="9999-12-31"
            label="Fecha fin"
            density="compact"
            variant="outlined"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-checkbox
            v-model="filtros.corteFechaEmpeno"
            label="Corte por fecha de empeño"
            density="compact"
            hide-details
          />
        </v-col>
      </v-row>
    </v-card>

    <v-card class="pa-4 mb-4" elevation="1">
      <div class="d-flex flex-wrap ga-2">
        <v-btn color="primary" prepend-icon="mdi-magnify" :loading="cargando" @click="consultar">
          Consultar
        </v-btn>
        <v-btn variant="tonal" prepend-icon="mdi-broom" :disabled="cargando" @click="limpiar">
          Limpiar
        </v-btn>
        <v-btn variant="tonal" prepend-icon="mdi-file-delimited" @click="descargar">
          Descargar CSV
        </v-btn>
      </div>
    </v-card>

    <v-card class="mb-4" elevation="1">
      <div class="tabla-scroll">
        <v-table class="tabla-listado" density="compact">
          <thead>
            <tr>
              <th>Descripción</th>
              <th class="text-end">Activos</th>
              <th class="text-end">Anulados</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="campo in CAMPOS_RESUMEN" :key="campo.campo">
              <td>{{ campo.texto }}</td>
              <td class="text-no-wrap text-end">{{ formatearValor(campo, resumenActivas[campo.campo]) }}</td>
              <td class="text-no-wrap text-end">{{ formatearValor(campo, resumenAnuladas[campo.campo]) }}</td>
            </tr>
          </tbody>
        </v-table>
      </div>
      <div class="text-caption text-medium-emphasis pa-3">
        Total pagos = Total interés + Total capital. Total devuelto = Devuelto efectivo + Devuelto transacción.
      </div>
    </v-card>

    <v-card class="mb-4" elevation="1">
      <div class="text-subtitle-1 font-weight-bold pa-3">Empeños activos</div>
      <div class="tabla-scroll">
        <v-table class="tabla-listado" density="compact">
          <thead>
            <tr>
              <th></th>
              <th v-for="col in columnas" :key="col.campo">{{ col.texto }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!activas.length">
              <td :colspan="columnas.length + 1" class="text-center py-6 text-medium-emphasis">
                No hay registros
              </td>
            </tr>
            <tr v-for="(fila, indice) in activas" :key="fila._key">
              <td>
                <v-btn
                  icon="mdi-delete"
                  size="small"
                  variant="text"
                  color="error"
                  title="Quitar esta fila"
                  @click="quitarFila(activas, indice)"
                />
              </td>
              <td
                v-for="col in columnas"
                :key="col.campo"
                :class="clasesCelda(col)"
              >
                {{ formatearValor(col, fila[col.campo]) }}
              </td>
            </tr>
          </tbody>
        </v-table>
      </div>
    </v-card>

    <v-card elevation="1">
      <div class="text-subtitle-1 font-weight-bold pa-3">Empeños anulados</div>
      <div class="tabla-scroll">
        <v-table class="tabla-listado" density="compact">
          <thead>
            <tr>
              <th></th>
              <th v-for="col in columnas" :key="col.campo">{{ col.texto }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!anuladas.length">
              <td :colspan="columnas.length + 1" class="text-center py-6 text-medium-emphasis">
                No hay registros
              </td>
            </tr>
            <tr v-for="(fila, indice) in anuladas" :key="fila._key">
              <td>
                <v-btn
                  icon="mdi-delete"
                  size="small"
                  variant="text"
                  color="error"
                  title="Quitar esta fila"
                  @click="quitarFila(anuladas, indice)"
                />
              </td>
              <td
                v-for="col in columnas"
                :key="col.campo"
                :class="clasesCelda(col)"
              >
                {{ formatearValor(col, fila[col.campo]) }}
              </td>
            </tr>
          </tbody>
        </v-table>
      </div>
    </v-card>
  </v-container>
</template>

<script>
import Swal from 'sweetalert2'
import empenoService from '@/services/empenoService'
import { useAuthStore } from '@/stores/auth'
import { descargarCsv, conSufijoAleatorio } from '@/utils/descargarCsv'
import {
  CAMPOS_RESUMEN_EMPENOS,
  COLUMNAS_TABLA_EMPENOS,
  diasInclusivos,
  sumarFilasEmpenos,
  construirCsvResumenEmpenos
} from '@/utils/resumenEmpenos'

const MAX_DIAS = 95

function hoyIso() {
  const f = new Date()
  const mes = String(f.getMonth() + 1).padStart(2, '0')
  const dia = String(f.getDate()).padStart(2, '0')
  return `${f.getFullYear()}-${mes}-${dia}`
}

export default {
  name: 'ResumenEmpenos',

  data() {
    return {
      cargando: false,
      contador: 0,
      filtros: { fechaInicio: '', fechaFin: '', corteFechaEmpeno: false },
      activas: [],
      anuladas: [],
      CAMPOS_RESUMEN: CAMPOS_RESUMEN_EMPENOS,
      // Cada tabla ya es de un solo estado: la columna estado solo va en el CSV
      columnas: COLUMNAS_TABLA_EMPENOS.filter((c) => c.campo !== 'estado')
    }
  },

  computed: {
    authStore() {
      return useAuthStore()
    },
    idEmpresa() {
      return this.authStore.empresaSeleccionada
    },
    resumenActivas() {
      return sumarFilasEmpenos(this.activas)
    },
    resumenAnuladas() {
      return sumarFilasEmpenos(this.anuladas)
    }
  },

  watch: {
    idEmpresa() {
      this.limpiar()
    }
  },

  methods: {
    async consultar() {
      if (this.cargando) return
      if (!this.idEmpresa) {
        await Swal.fire('Atención', 'Seleccione una empresa en la barra superior', 'warning')
        return
      }
      const { fechaInicio, fechaFin, corteFechaEmpeno } = this.filtros
      if (!fechaInicio || !fechaFin) {
        await Swal.fire('Atención', 'Ingrese la fecha inicio y la fecha fin', 'warning')
        return
      }
      if (fechaInicio > fechaFin) {
        await Swal.fire('Atención', 'La fecha inicio no puede ser mayor que la fecha fin', 'warning')
        return
      }
      const dias = diasInclusivos(fechaInicio, fechaFin)
      if (!Number.isFinite(dias) || dias > MAX_DIAS) {
        await Swal.fire('Atención', `El rango de fechas no puede superar los ${MAX_DIAS} días`, 'warning')
        return
      }

      this.cargando = true
      const empresaConsulta = this.idEmpresa
      try {
        const { data } = await empenoService.getResumenEmpenos({
          idEmpresa: empresaConsulta,
          fechaInicio,
          fechaFin,
          corteFechaEmpeno: !!corteFechaEmpeno
        })
        // Si la empresa cambió mientras se consultaba, no mezclar resultados
        if (empresaConsulta !== this.idEmpresa) return
        const [grupoActivas, grupoAnuladas] = data.data || []
        if (grupoActivas) {
          this.activas.push({ ...grupoActivas, corteFechaEmpeno: !!corteFechaEmpeno, _key: this.contador++ })
        }
        if (grupoAnuladas) {
          this.anuladas.push({ ...grupoAnuladas, corteFechaEmpeno: !!corteFechaEmpeno, _key: this.contador++ })
        }
      } catch (error) {
        const mensaje = error.response?.data?.msg ||
          error.response?.data?.errors?.[0]?.msg ||
          'No se pudo consultar el resumen de empeños'
        await Swal.fire('Error', mensaje, 'error')
      } finally {
        this.cargando = false
      }
    },

    limpiar() {
      this.activas = []
      this.anuladas = []
    },

    quitarFila(lista, indice) {
      lista.splice(indice, 1)
    },

    async descargar() {
      if (!this.activas.length && !this.anuladas.length) {
        await Swal.fire('Atención', 'No hay datos para descargar', 'warning')
        return
      }
      descargarCsv(
        conSufijoAleatorio(`resumen_empenos_${hoyIso()}.csv`),
        construirCsvResumenEmpenos(this.activas, this.anuladas)
      )
    },

    clasesCelda(col) {
      return ['moneda', 'cantidad'].includes(col.tipo) ? 'text-no-wrap text-end' : 'text-no-wrap'
    },

    formatearValor(col, valor) {
      if (valor === null || valor === undefined || valor === '') return '-'
      switch (col.tipo) {
        case 'moneda':
          return this.formatearMoneda(valor)
        case 'cantidad':
          return Number(valor).toLocaleString('es-CO', { maximumFractionDigits: 0 })
        case 'fecha':
          return this.formatearFecha(valor)
        case 'booleano':
          return valor === true || valor === 'true' || valor === 1 ? 'Sí' : 'No'
        default:
          return String(valor)
      }
    },

    formatearMoneda(valor) {
      return `$ ${Number(valor || 0).toLocaleString('es-CO', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`
    },

    formatearFecha(valor) {
      // aaaa-mm-dd hh:mm:ss -> dd/mm/aaaa hh:mm, sin pasar por new Date()
      const [fecha, hora] = String(valor).trim().split(/[ T]/)
      const [anio, mes, dia] = fecha.split('-')
      const base = `${dia}/${mes}/${anio}`
      return hora ? `${base} ${hora.slice(0, 5)}` : base
    }
  }
}
</script>

<style scoped>
.tabla-scroll {
  overflow-x: auto;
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
