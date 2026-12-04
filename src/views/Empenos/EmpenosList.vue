<template>
  <v-container fluid class="pa-6">
    <div class="d-flex align-center justify-space-between mb-4">
      <h1 class="text-h5">Empeños</h1>
      <div class="d-flex ga-2">
        <v-btn  variant="tonal" prepend-icon="mdi-calendar-refresh" :loading="actualizando" :disabled="actualizando" @click="actualizarPeriodos" >
          Actualizar periodos
        </v-btn>
        <v-btn variant="tonal" prepend-icon="mdi-alert-circle-outline" @click="dialogMora = true">
          Reporte de mora
        </v-btn>
        <v-btn color="primary" prepend-icon="mdi-plus" @click="irNuevo">
          Agregar
        </v-btn>
      </div>
    </div>

    <v-card class="pa-4">
      <v-row dense align="center" class="mb-2">
        <v-col cols="12">
          <div class="d-flex align-center">
            <v-btn
              icon="mdi-account-search"
              size="small"
              variant="tonal"
              title="Buscar cliente"
              @click="dialogCliente = true"
            />
            <v-text-field
              :model-value="clienteSeleccionado ? clienteSeleccionado.Nombre : ''"
              label="Cliente"
              placeholder="Todos"
              readonly
              density="compact"
              variant="outlined"
              hide-details
            />
            <v-btn
              v-if="clienteSeleccionado"
              icon="mdi-close"
              variant="text"
              size="small"
              title="Quitar el filtro de cliente"
              @click="limpiarCliente"
            />
          </div>
        </v-col>
      </v-row>

      <v-row dense align="center" class="mb-2">
        <v-col cols="6" sm="3">
          <v-text-field
            v-model="filtros.fechaInicio"
            label="Registrado desde"
            type="date"
            clearable
            density="compact"
            variant="outlined"
            hide-details
          />
        </v-col>
        <v-col cols="6" sm="3">
          <v-text-field
            v-model="filtros.fechaFin"
            label="Registrado hasta"
            type="date"
            clearable
            density="compact"
            variant="outlined"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="3">
          <v-select
            v-model="filtros.estadoEmpeno"
            :items="opcionesEstado"
            item-title="texto"
            item-value="valor"
            label="Estado"
            density="compact"
            variant="outlined"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="3">
          <v-text-field
            v-model="numeroEmpeno"
            label="N° de empeño"
            type="number"
            min="1"
            density="compact"
            variant="outlined"
            hide-details
            clearable
            @keyup.enter="onClickConsultar"
          />
        </v-col>
      </v-row>

      <v-row dense align="center" class="mb-2">
        <v-col cols="12" sm="3">
          <v-text-field
            v-model="filtros.textoFiltro"
            label="Buscar"
            maxlength="300"
            :disabled="!textoFiltroAplica"
            :hint="textoFiltroAplica ? 'Código de contrato, nombre o número de documento' : 'No aplica para este criterio de orden'"
            persistent-hint
            clearable
            density="compact"
            variant="outlined"
            hide-details="auto"
          />
        </v-col>
        <v-col cols="6" sm="3">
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
        <v-col cols="6" sm="3">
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
        <v-col cols="12" sm="3">
          <v-btn color="primary" variant="tonal" block @click="onClickConsultar">
            Consultar
          </v-btn>
        </v-col>
      </v-row>

      <div style="overflow-x: auto;">
        <v-table class="tabla-listado" density="compact">
          <thead>
            <tr>
              <th>Contrato</th>
              <th>Fecha inicio</th>
              <th class="text-end">Tasa</th>
              <th>Último pago</th>
              <th>Cliente</th>
              <th class="text-end">Monto inicial</th>
              <th class="text-end">Saldo capital</th>
              <th class="text-end">Capital pagado</th>
              <th class="text-center">Estado</th>
              <th class="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="cargando">
              <td colspan="10" class="text-center py-6">
                <v-progress-circular indeterminate color="primary" />
              </td>
            </tr>
            <tr v-else-if="!empenos.length">
              <td colspan="10" class="text-center py-6 text-medium-emphasis">
                No hay registros para mostrar
              </td>
            </tr>
            <tr v-for="empeno in empenos" :key="empeno.empId">
              <td>{{ empeno.empCodigoContrato || '-' }}</td>
              <td>{{ formatearFecha(empeno.empFechaInicio) }}</td>
              <td class="text-end">{{ formatearTasa(empeno.empTasa) }}</td>
              <td>{{ formatearFecha(empeno.empFechaUltimoPago) }}</td>
              <td>
                {{ empeno.empTerceroNombre || '-' }}
                <div class="text-caption text-medium-emphasis">
                  {{ empeno.empTerceroTipoDoc || '' }} {{ empeno.empTerceroNumeroDoc || '' }}
                </div>
              </td>
              <td class="text-end">{{ formatearMoneda(empeno.empMontoInicial) }}</td>
              <td class="text-end">{{ formatearMoneda(empeno.empSaldoCapital) }}</td>
              <td class="text-end">{{ formatearMoneda(capitalPagado(empeno)) }}</td>
              <td class="text-center">
                <span v-if="empeno.empEstado === 'ACTIVO'">ACTIVO</span>
                <v-chip
                  v-else-if="empeno.empEstado"
                  :color="colorEstado(empeno.empEstado)"
                  size="small"
                  variant="tonal"
                >
                  {{ empeno.empEstado }}
                </v-chip>
                <span v-else>-</span>
              </td>
              <td class="text-center text-no-wrap">
                <v-btn icon="mdi-pencil" size="small"  variant="text" title="Ver detalle del empeño"  @click="irDetalle(empeno)"/>
                <v-btn
                  icon="mdi-printer"
                  size="small"
                  variant="text"
                  title="Imprimir contrato"
                  :loading="imprimiendoId === empeno.empId"
                  :disabled="imprimiendoId !== null"
                  @click="imprimirContrato(empeno)"
                />
              </td>
            </tr>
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
    </v-card>

    <ClientesSeleccionar  v-model="dialogCliente" :id-empresa="idEmpresa"  @seleccionar="onClienteSeleccionado" />

    <EmpenosMoraDialog v-model="dialogMora" :id-empresa="idEmpresa" />
  </v-container>
</template>

<script>
import Swal from 'sweetalert2'
import empenoService from '@/services/empenoService'
import terceroService from '@/services/terceroService'
import { generarPdfEmpeno } from '@/utils/empenoPdf'
import { useAuthStore } from '@/stores/auth'
import ClientesSeleccionar from '@/views/Clientes/ClientesSeleccionar.vue'
import EmpenosMoraDialog from '@/views/Empenos/EmpenosMoraDialog.vue'

export default {
  name: 'EmpenosList',

  components: { ClientesSeleccionar, EmpenosMoraDialog },

  data() {
    return {
      cargando: false,
      actualizando: false,
      imprimiendoId: null,
      empenos: [],
      cantData: 0,
      pagina: 1,
      dialogCliente: false,
      dialogMora: false,
      clienteSeleccionado: null,
      numeroEmpeno: '',
      filtros: {
        campoOrdenar: 7,
        orden: 'DESC',
        textoFiltro: '',
        fechaInicio: null,
        fechaFin: null,
        idTercero: 0,
        estadoEmpeno: null
      },
      opcionesEstado: [
        { valor: null, texto: 'Todos' },
        { valor: 'ACTIVO', texto: 'Activo' },
        { valor: 'EN_MORA', texto: 'En mora' },
        { valor: 'FINALIZADO', texto: 'Finalizado' },
        { valor: 'REFINANCIADO', texto: 'Refinanciado' },
        { valor: 'ADJUDICADO', texto: 'Adjudicado' },
        { valor: 'ANULADO', texto: 'Anulado' }
      ],
      opcionesCampoOrdenar: [
        { valor: 1, texto: 'Código de contrato' },
        { valor: 2, texto: 'Nombre del cliente' },
        { valor: 3, texto: 'Número de documento' },
        { valor: 4, texto: 'Monto inicial' },
        { valor: 5, texto: 'Saldo capital' },
        { valor: 6, texto: 'Fecha de inicio' },
        { valor: 7, texto: 'Fecha de creación' }
      ],
      opcionesOrden: [
        { valor: 'DESC', texto: 'Descendente' },
        { valor: 'ASC', texto: 'Ascendente' }
      ]
    }
  },

  computed: {
    authStore() {
      return useAuthStore()
    },
    idEmpresa() {
      return this.authStore.empresaSeleccionada
    },
    totalPaginas() {
      return Math.max(1, Math.ceil(this.cantData / 50))
    },
    textoFiltroAplica() {
      return this.filtros.campoOrdenar >= 1 && this.filtros.campoOrdenar <= 3
    }
  },

  watch: {
    idEmpresa() {
      this.clienteSeleccionado = null
      this.filtros.idTercero = 0
      this.consultar()
    }
  },

  created() {
    this.consultar()
  },

  methods: {
    // Con un número de empeño digitado, el botón Consultar abre ese empeño;
    // sin número, consulta el listado con los filtros.
    onClickConsultar() {
      const texto = this.numeroEmpeno === null || this.numeroEmpeno === undefined
        ? ''
        : String(this.numeroEmpeno).trim()
      if (!texto) {
        this.consultar()
        return
      }
      const empId = Number(texto)
      if (!Number.isInteger(empId) || empId <= 0) {
        Swal.fire('Atención', 'El número de empeño debe ser un entero mayor que cero', 'warning')
        return
      }
      const idEmpresa = Number(this.idEmpresa)
      if (!Number.isInteger(idEmpresa) || idEmpresa <= 0) {
        Swal.fire('Atención', 'Seleccione una empresa en la barra superior', 'warning')
        return
      }
      this.irDetalle({ empId })
    },

    consultar() {
      this.buscar(1)
    },

    async actualizarPeriodos() {
      if (this.actualizando) return
      const idEmpresa = Number(this.idEmpresa)
      if (!Number.isInteger(idEmpresa) || idEmpresa <= 0) {
        Swal.fire('Atención', 'Seleccione una empresa en la barra superior', 'warning')
        return
      }

      this.actualizando = true
      try {
        const { data } = await empenoService.actualizarPeriodos({ idEmpresa })
        const fallidos = Array.isArray(data.fallidos) ? data.fallidos : []
        const resumen = `Empeños revisados: ${data.empenosTocados ?? 0}. ` +
          `Períodos creados: ${data.periodosCreados ?? 0}. ` +
          `Períodos atrasados: ${data.periodosAtrasados ?? 0}.`
        if (fallidos.length) {
          const ids = fallidos.map((f) => f.empenoId).join(', ')
          await Swal.fire('Actualizado con errores', `${resumen} No se pudieron procesar los empeños: ${ids}.`, 'warning')
        } else {
          await Swal.fire('Éxito', resumen, 'success')
        }
        this.consultar()
      } catch (error) {
        const mensaje = error.response?.data?.msg || 'No se pudieron actualizar los periodos'
        Swal.fire('Error', mensaje, 'error')
      } finally {
        this.actualizando = false
      }
    },

    irPagina(pagina) {
      this.buscar(pagina)
    },

    async buscar(pagina) {
      const idEmpresa = Number(this.idEmpresa)
      if (!Number.isInteger(idEmpresa) || idEmpresa <= 0) {
        Swal.fire('Atención', 'Seleccione una empresa en la barra superior', 'warning')
        return
      }

      const idTercero = Number(this.filtros.idTercero)
      if (!Number.isInteger(idTercero) || idTercero < 0) {
        Swal.fire('Atención', 'Seleccione un cliente válido', 'warning')
        return
      }

      this.cargando = true
      try {
        const { data } = await empenoService.getAll({
          idEmpresa,
          campoOrdenar: this.filtros.campoOrdenar,
          orden: this.filtros.orden,
          pagina,
          textoFiltro: this.textoFiltroAplica ? String(this.filtros.textoFiltro || '').slice(0, 300) : '',
          fechaInicio: this.filtros.fechaInicio || null,
          fechaFin: this.filtros.fechaFin || null,
          idTercero,
          estadoEmpeno: this.filtros.estadoEmpeno || null
        })
        console.log(data.data)
        this.empenos = data.data || []
        this.cantData = data.cantData || 0
        this.pagina = pagina
      } catch (error) {
        const mensaje = error.response?.data?.msg || 'No se pudieron consultar los empeños'
        Swal.fire('Error', mensaje, 'error')
      } finally {
        this.cargando = false
      }
    },

    onClienteSeleccionado(cliente) {
      this.clienteSeleccionado = cliente
      this.filtros.idTercero = Number(cliente.Id)
      this.consultar()
    },

    limpiarCliente() {
      this.clienteSeleccionado = null
      this.filtros.idTercero = 0
      this.consultar()
    },

    irNuevo() {
      this.$router.push({ name: 'EmpenosNuevo' })
    },

    irDetalle(empeno) {
      this.$router.push({
        name: 'EmpenosDetalle',
        params: {
          EmpId: Number(this.idEmpresa),
          EmpenoId: empeno.empId
        }
      })
    },

    // Reimprime el contrato igual que al crearlo (EmpenosForm.imprimirContrato): /getidempeno trae
    // el empeño con la misma forma que la respuesta de /newempeno, mas la empresa completa y, del
    // cliente, el celular y la direccion. Si esas dos consultas fallan, el contrato sale igual.
    async imprimirContrato(fila) {
      if (this.imprimiendoId !== null) return
      const idEmpresa = Number(this.idEmpresa)
      this.imprimiendoId = fila.empId
      try {
        const { data } = await empenoService.getById({ idEmpresa, idEmpeno: Number(fila.empId) })
        const empeno = data?.data
        if (!empeno) throw new Error('No se recibieron los datos del empeño')

        let empresa = this.authStore.empresaActual || {}
        try {
          empresa = await this.authStore.obtenerDatosEmpresa(idEmpresa)
        } catch {
          // se usan los datos de la sesion
        }

        let cliente = { Celular: '', Direccion: '' }
        const idTercero = Number(empeno.empTerceroId)
        if (Number.isInteger(idTercero) && idTercero > 0) {
          try {
            const { data: datosTercero } = await terceroService.getById({ idEmpresa, idTercero })
            cliente = {
              Celular: datosTercero?.data?.terCelular || '',
              Direccion: datosTercero?.data?.terDireccion || ''
            }
          } catch {
            // sin celular ni direccion
          }
        }

        await generarPdfEmpeno({ empeno, empresa, cliente })
      } catch (error) {
        const mensaje =
          error.response?.data?.msg ||
          error.response?.data?.errors?.[0]?.msg ||
          error.message ||
          'No se pudo generar el contrato'
        Swal.fire('Error', mensaje, 'error')
      } finally {
        this.imprimiendoId = null
      }
    },

    formatearFecha(valor) {
      if (!valor) return '-'
      const partes = String(valor).slice(0, 10).split('-')
      if (partes.length !== 3) return '-'
      const [anio, mes, dia] = partes.map(Number)
      if (!anio || !mes || !dia) return '-'
      return new Date(anio, mes - 1, dia).toLocaleDateString('es-CO')
    },

    formatearTasa(valor) {
      if (valor === null || valor === undefined || valor === '') return '-'
      const numero = Number(valor)
      if (!Number.isFinite(numero)) return String(valor)
      return `${numero.toLocaleString('es-CO', { maximumFractionDigits: 2 })} %`
    },

    formatearMoneda(valor) {
      if (valor === null || valor === undefined || valor === '') return '-'
      const numero = Number(valor)
      if (!Number.isFinite(numero)) return String(valor)
      return `$ ${numero.toLocaleString('es-CO', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`
    },

    capitalPagado(empeno) {
      const montoInicial = Number(empeno.empMontoInicial)
      const saldoCapital = Number(empeno.empSaldoCapital)
      if (!Number.isFinite(montoInicial) || !Number.isFinite(saldoCapital)) return null
      return Math.round((montoInicial - saldoCapital) * 100) / 100
    },

    colorEstado(estado) {
      return {
        FINALIZADO: 'success',
        ADJUDICADO: 'warning',
        REFINANCIADO: 'info',
        EN_MORA: 'error',
        ANULADO: 'grey'
      }[estado]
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
