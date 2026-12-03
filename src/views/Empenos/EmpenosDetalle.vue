<template>
  <v-container fluid class="pa-6">
    <div class="d-flex align-center ga-3 mb-4">
      <v-btn
        icon="mdi-arrow-left"
        variant="tonal"
        size="small"
        title="Volver a empeños"
        @click="volver"
      />
      <div class="flex-grow-1">
        <h1 class="text-h5">Detalle del empeño</h1>
        <div v-if="empeno" class="d-flex align-center ga-2 mt-1">
          <span class="text-body-2 text-medium-emphasis">
            Contrato {{ empeno.empCodigoContrato || '-' }}
          </span>
          <span v-if="empeno.empEstado === 'ACTIVO'" class="text-caption">ACTIVO</span>
          <v-chip
            v-else-if="empeno.empEstado"
            :color="colorEstado(empeno.empEstado)"
            size="small"
            variant="tonal"
          >
            {{ empeno.empEstado }}
          </v-chip>
        </div>
      </div>
      <div v-if="empeno" class="d-flex flex-wrap ga-2">
        <v-btn
          variant="tonal"
          prepend-icon="mdi-printer"
          :loading="imprimiendo"
          :disabled="imprimiendo"
          @click="imprimirContrato"
        >
          Imprimir contrato
        </v-btn>
        <v-menu>
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              variant="tonal"
              prepend-icon="mdi-receipt-text"
              append-icon="mdi-menu-down"
              :loading="imprimiendoReciboId !== null && imprimiendoReciboId === ultimoPagoId"
              :disabled="!pagos.length || imprimiendoReciboId !== null"
              :title="pagos.length ? 'Recibo del último pago' : 'El empeño no tiene pagos'"
            >
              Imprimir recibo
            </v-btn>
          </template>
          <v-list density="compact">
            <v-list-item
              v-for="formato in formatosRecibo"
              :key="formato.valor"
              :title="formato.texto"
              @click="imprimirRecibo(pagos.length - 1, formato.valor)"
            />
          </v-list>
        </v-menu>
        <v-btn
          v-if="esVivo"
          color="primary"
          prepend-icon="mdi-cash"
          @click="dialogPago = true"
        >
          Pagar
        </v-btn>
        <v-btn
          v-if="puedeRetirar"
          variant="tonal"
          prepend-icon="mdi-diamond-stone"
          @click="dialogRetiro = true"
        >
          Retirar joyas
        </v-btn>
        <v-btn
          v-if="puedeEntregar"
          variant="tonal"
          prepend-icon="mdi-package-variant"
          :loading="entregando"
          :disabled="entregando"
          @click="entregarJoyas"
        >
          Entregar joyas
        </v-btn>
        <v-btn
          v-if="esVivo"
          variant="tonal"
          color="warning"
          prepend-icon="mdi-gavel"
          @click="dialogAdjudicar = true"
        >
          Adjudicar
        </v-btn>
        <v-btn
          v-if="esVivo"
          variant="tonal"
          color="error"
          prepend-icon="mdi-cancel"
          title="Anular un empeño registrado por error"
          @click="dialogAnular = true"
        >
          Anular
        </v-btn>
      </div>
    </div>

    <v-card v-if="cargando" class="pa-8 d-flex justify-center" elevation="1">
      <v-progress-circular indeterminate color="primary" />
    </v-card>

    <v-alert v-else-if="!empeno" type="info" variant="tonal">
      No se encontró la información del empeño.
    </v-alert>

    <template v-else>
      <v-row>
        <v-col cols="12" md="4">
          <v-card class="pa-5 h-100" elevation="1">
            <div class="text-subtitle-1 font-weight-medium mb-4">Resumen financiero</div>
            <div class="dato-financiero mb-4">
              <div class="text-caption text-medium-emphasis">Monto inicial</div>
              <div class="text-h5 font-weight-bold">{{ formatearMoneda(empeno.empMontoInicial) }}</div>
            </div>
            <div class="dato-financiero mb-4">
              <div class="text-caption text-medium-emphasis">Saldo capital</div>
              <div class="text-h5 font-weight-bold">{{ formatearMoneda(empeno.empSaldoCapital) }}</div>
            </div>
            <div class="dato-financiero">
              <div class="text-caption text-medium-emphasis">Tasa de interés</div>
              <div class="text-h5 font-weight-bold">{{ formatearTasa(empeno.empTasa) }}</div>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" md="8">
          <v-card class="pa-5 h-100" elevation="1">
            <div class="text-subtitle-1 font-weight-medium mb-3">Datos del contrato</div>
            <v-row dense>
              <v-col cols="12" sm="6">
                <div class="dato-etiqueta">Código de contrato</div>
                <div>{{ empeno.empCodigoContrato || '-' }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="dato-etiqueta">Método de pago</div>
                <div>{{ empeno.empMetodoPago || '-' }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="dato-etiqueta">Fecha de inicio</div>
                <div>{{ formatearFecha(empeno.empFechaInicio) }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="dato-etiqueta">Último pago</div>
                <div>{{ formatearFecha(empeno.empFechaUltimoPago) }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="dato-etiqueta">Cliente</div>
                <div>{{ empeno.empTerceroNombre || '-' }}</div>
                <div class="text-caption text-medium-emphasis">
                  {{ empeno.empTerceroTipoDoc || '' }} {{ empeno.empTerceroNumeroDoc || '' }}
                </div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="dato-etiqueta">Ciudad del documento</div>
                <div>{{ empeno.empTerceroCiudadDoc || '-' }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="dato-etiqueta">Fecha de creación</div>
                <div>{{ formatearFechaHora(empeno.empFecha) }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="dato-etiqueta">Usuario</div>
                <div>{{ empeno.empUsuario || '-' }}</div>
              </v-col>
              <v-col v-if="empeno.empEmpenoOrigenId" cols="12" sm="6">
                <div class="dato-etiqueta">Reemplaza al empeño</div>
                <div>{{ empeno.empEmpenoOrigenId }}</div>
              </v-col>
            </v-row>
          </v-card>
        </v-col>
      </v-row>

      <v-card v-if="empeno.empFechaAdjudicacion" class="mt-5 pa-5" elevation="1">
        <div class="text-subtitle-1 font-weight-medium mb-3">Adjudicación</div>
        <v-row dense>
          <v-col cols="12" sm="4">
            <div class="dato-etiqueta">Fecha</div>
            <div>{{ formatearFecha(empeno.empFechaAdjudicacion) }}</div>
          </v-col>
          <v-col cols="12" sm="4">
            <div class="dato-etiqueta">Valor de compra</div>
            <div>{{ formatearMoneda(empeno.empValorCompraAdjudicacion) }}</div>
          </v-col>
          <v-col cols="12" sm="4">
            <div class="dato-etiqueta">Efectivo entregado</div>
            <div>{{ formatearMoneda(empeno.empEfectivoEntregado) }}</div>
          </v-col>
          <v-col cols="12" sm="4">
            <div class="dato-etiqueta">Capital adjudicado</div>
            <div>{{ formatearMoneda(empeno.empCapitalAdjudicado) }}</div>
          </v-col>
          <v-col cols="12" sm="4">
            <div class="dato-etiqueta">Intereses adjudicados</div>
            <div>{{ formatearMoneda(empeno.empInteresesAdjudicados) }}</div>
          </v-col>
          <v-col cols="12" sm="4">
            <div class="dato-etiqueta">Períodos cobrados</div>
            <div>{{ formatearNumero(empeno.empPeriodosAdjudicados) }}</div>
          </v-col>
          <v-col cols="12" sm="4">
            <div class="dato-etiqueta">Usuario</div>
            <div>{{ empeno.empUsuarioAdjudicacion || '-' }}</div>
          </v-col>
        </v-row>
      </v-card>

      <v-card v-if="empeno.empFechaRetiro" class="mt-5 pa-5" elevation="1">
        <div class="text-subtitle-1 font-weight-medium mb-3">Retiro</div>
        <v-row dense>
          <v-col cols="12" sm="4">
            <div class="dato-etiqueta">Fecha</div>
            <div>{{ formatearFecha(empeno.empFechaRetiro) }}</div>
          </v-col>
          <v-col cols="12" sm="4">
            <div class="dato-etiqueta">Valor negociado</div>
            <div>{{ formatearMoneda(empeno.empValorRetiro) }}</div>
          </v-col>
          <v-col cols="12" sm="4">
            <div class="dato-etiqueta">Intereses</div>
            <div>{{ formatearMoneda(empeno.empInteresesRetiro) }}</div>
          </v-col>
          <v-col cols="12" sm="4">
            <div class="dato-etiqueta">Capital</div>
            <div>{{ formatearMoneda(empeno.empCapitalRetiro) }}</div>
          </v-col>
          <v-col cols="12" sm="4">
            <div class="dato-etiqueta">Saldo perdonado</div>
            <div>{{ formatearMoneda(empeno.empSaldoPerdonado) }}</div>
          </v-col>
          <v-col cols="12" sm="4">
            <div class="dato-etiqueta">Usuario</div>
            <div>{{ empeno.empUsuarioRetiro || '-' }}</div>
          </v-col>
        </v-row>
      </v-card>

      <v-card class="mt-5" elevation="1">
        <div class="pa-4 pb-2 text-subtitle-1 font-weight-medium">Artículos en garantía</div>
        <div class="tabla-contenedor">
          <v-table class="tabla-detalle" density="comfortable">
            <thead>
              <tr>
                <th>Artículo</th>
                <th>Bodega</th>
                <th class="text-end">Cantidad</th>
                <th class="text-end">Valor avalúo</th>
                <th>Observación</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!articulos.length">
                <td colspan="6" class="text-center text-medium-emphasis py-5">
                  No hay artículos registrados.
                </td>
              </tr>
              <tr v-for="articulo in articulos" :key="articulo.empartId">
                <td>
                  {{ articulo.empartArticuloNombre || '-' }}
                  <div v-if="articulo.empartPropiedades" class="text-caption text-medium-emphasis">
                    {{ articulo.empartPropiedades }}
                  </div>
                </td>
                <td>{{ articulo.empartBodega || '-' }}</td>
                <td class="text-end">{{ formatearCantidad(articulo.empartCantidad) }}</td>
                <td class="text-end">{{ formatearMoneda(articulo.empartValorAvaluo) }}</td>
                <td>{{ articulo.empartObservacion || '-' }}</td>
                <td>{{ articulo.empartEstado || '-' }}</td>
              </tr>
            </tbody>
          </v-table>
        </div>
      </v-card>

      <v-card class="mt-5" elevation="1">
        <div class="pa-4 pb-2 text-subtitle-1 font-weight-medium">Períodos</div>
        <div class="tabla-contenedor">
          <v-table class="tabla-detalle" density="comfortable">
            <thead>
              <tr>
                <th class="text-end">N.º</th>
                <th>Fecha inicio</th>
                <th>Vencimiento</th>
                <th class="text-end">Interés esperado</th>
                <th class="text-end">Interés cobrado</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!periodos.length">
                <td colspan="6" class="text-center text-medium-emphasis py-5">
                  No hay períodos registrados.
                </td>
              </tr>
              <tr v-for="periodo in periodos" :key="periodo.empperId">
                <td class="text-end">{{ periodo.empperNumero }}</td>
                <td>{{ formatearFecha(periodo.empperFechaInicio) }}</td>
                <td>{{ formatearFecha(periodo.empperFechaVencimiento) }}</td>
                <td class="text-end">{{ formatearMoneda(periodo.empperInteresEsperado) }}</td>
                <td class="text-end">{{ formatearMoneda(periodo.empperInteresCobrado) }}</td>
                <td>{{ periodo.empperEstado || '-' }}</td>
              </tr>
            </tbody>
          </v-table>
        </div>
      </v-card>

      <v-card class="mt-5" elevation="1">
        <div class="pa-4 pb-2 text-subtitle-1 font-weight-medium">Pagos</div>
        <div class="tabla-contenedor">
          <v-table class="tabla-detalle" density="comfortable">
            <thead>
              <tr>
                <th>Fecha de pago</th>
                <th>Fecha de registro</th>
                <th>Método</th>
                <th class="text-end">Total</th>
                <th class="text-end">Interés</th>
                <th class="text-end">Capital</th>
                <th class="text-end">Saldo posterior</th>
                <th>Descuento</th>
                <th>Usuario</th>
                <th class="text-center">Recibo</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!pagos.length">
                <td colspan="10" class="text-center text-medium-emphasis py-5">
                  No hay pagos registrados.
                </td>
              </tr>
              <tr v-for="(pago, indice) in pagos" :key="pago.emppagoId">
                <td>{{ formatearFecha(pago.emppagoFechaPago) }}</td>
                <td>{{ formatearFechaHora(pago.emppagoFechaRegistro) }}</td>
                <td>{{ pago.emppagoMetodoPago || '-' }}</td>
                <td class="text-end">{{ formatearMoneda(pago.emppagoMontoTotal) }}</td>
                <td class="text-end">{{ formatearMoneda(pago.emppagoInteres) }}</td>
                <td class="text-end">{{ formatearMoneda(pago.emppagoCapital) }}</td>
                <td class="text-end">{{ formatearMoneda(pago.emppagoSaldoPosterior) }}</td>
                <td>{{ Number(pago.emppagoConDescuento) ? 'Sí' : 'No' }}</td>
                <td>{{ pago.emppagoUsuario || '-' }}</td>
                <td class="text-center">
                  <v-menu>
                    <template #activator="{ props }">
                      <v-btn
                        v-bind="props"
                        icon="mdi-printer"
                        size="small"
                        variant="text"
                        title="Imprimir recibo de este pago"
                        :loading="imprimiendoReciboId === pago.emppagoId"
                        :disabled="imprimiendoReciboId !== null"
                      />
                    </template>
                    <v-list density="compact">
                      <v-list-item
                        v-for="formato in formatosRecibo"
                        :key="formato.valor"
                        :title="formato.texto"
                        @click="imprimirRecibo(indice, formato.valor)"
                      />
                    </v-list>
                  </v-menu>
                </td>
              </tr>
            </tbody>
          </v-table>
        </div>
      </v-card>

      <!-- Copia congelada que el servidor tomo de CLAUCONTEMPENO al crear el empeño. null si en ese
           momento no existia, estaba inactiva o vacia (y en los anteriores al 2026-11-25). -->
      <v-card class="mt-5 pa-5" elevation="1">
        <div class="text-subtitle-1 font-weight-medium mb-2">Cláusulas del contrato</div>
        <div v-if="clausulas" class="clausulas text-body-2">{{ clausulas }}</div>
        <div v-else class="text-body-2 text-medium-emphasis">
          Este empeño se registró sin cláusulas.
        </div>
      </v-card>
    </template>

    <EmpenoPagoDialog
      v-model="dialogPago"
      :id-empresa="idEmpresaRuta"
      :empeno="empeno"
      @guardado="consultarDetalle"
    />

    <EmpenoRetiroDialog
      v-model="dialogRetiro"
      :id-empresa="idEmpresaRuta"
      :empeno="empeno"
      @guardado="consultarDetalle"
    />

    <EmpenoAdjudicarDialog
      v-model="dialogAdjudicar"
      :id-empresa="idEmpresaRuta"
      :empeno="empeno"
      @guardado="consultarDetalle"
    />

    <EmpenoAnularDialog
      v-model="dialogAnular"
      :id-empresa="idEmpresaRuta"
      :empeno="empeno"
      @guardado="consultarDetalle"
    />
  </v-container>
</template>

<script>
import Swal from 'sweetalert2'
import empenoService from '@/services/empenoService'
import terceroService from '@/services/terceroService'
import { generarPdfEmpeno } from '@/utils/empenoPdf'
import { generarReciboPagoEmpeno } from '@/utils/empenoPagosPdf'
import { generarTirillaPagoEmpeno } from '@/utils/tirillaPagoEmpeno'
import { useAuthStore } from '@/stores/auth'
import EmpenoPagoDialog from '@/views/Empenos/EmpenoPagoDialog.vue'
import EmpenoRetiroDialog from '@/views/Empenos/EmpenoRetiroDialog.vue'
import EmpenoAdjudicarDialog from '@/views/Empenos/EmpenoAdjudicarDialog.vue'
import EmpenoAnularDialog from '@/views/Empenos/EmpenoAnularDialog.vue'

export default {
  name: 'EmpenosDetalle',

  components: { EmpenoPagoDialog, EmpenoRetiroDialog, EmpenoAdjudicarDialog, EmpenoAnularDialog },

  data() {
    return {
      cargando: false,
      entregando: false,
      imprimiendo: false,
      imprimiendoReciboId: null,
      formatosRecibo: [
        { valor: 'carta', texto: 'Recibo (carta)' },
        { valor: 80, texto: 'Tirilla 80 mm' },
        { valor: 50, texto: 'Tirilla 50 mm' }
      ],
      empeno: null,
      dialogPago: false,
      dialogRetiro: false,
      dialogAdjudicar: false,
      dialogAnular: false
    }
  },

  computed: {
    authStore() {
      return useAuthStore()
    },
    idEmpresaRuta() {
      return Number(this.$route.params.EmpId)
    },
    esVivo() {
      return ['ACTIVO', 'EN_MORA'].includes(this.empeno?.empEstado)
    },
    puedeRetirar() {
      return this.esVivo || this.empeno?.empEstado === 'FINALIZADO'
    },
    puedeEntregar() {
      return this.empeno?.empEstado === 'FINALIZADO' &&
        this.articulos.some((articulo) => articulo.empartEstado === 'EN_CUSTODIA')
    },
    articulos() {
      return Array.isArray(this.empeno?.articulos) ? this.empeno.articulos : []
    },
    periodos() {
      return Array.isArray(this.empeno?.periodos) ? this.empeno.periodos : []
    },
    pagos() {
      return Array.isArray(this.empeno?.pagos) ? this.empeno.pagos : []
    },
    ultimoPagoId() {
      return this.pagos.length ? this.pagos[this.pagos.length - 1].emppagoId : null
    },
    clausulas() {
      return String(this.empeno?.empClausulas ?? '').trim()
    }
  },

  created() {
    this.consultarDetalle()
  },

  methods: {
    async consultarDetalle() {
      const idEmpresa = Number(this.$route.params.EmpId)
      const idEmpeno = Number(this.$route.params.EmpenoId)
      if (!Number.isInteger(idEmpresa) || idEmpresa <= 0 || !Number.isInteger(idEmpeno) || idEmpeno <= 0) {
        await Swal.fire('Atención', 'La empresa o el empeño indicado no es válido.', 'warning')
        this.volver()
        return
      }

      this.cargando = true
      try {
        const { data } = await empenoService.getById({ idEmpresa, idEmpeno })
        this.empeno = data?.data || null
        if (!this.empeno) {
          const mensaje = data?.msg || 'No se encontró la información del empeño.'
          await Swal.fire('Atención', mensaje, 'warning')
        }
      } catch (error) {
        const mensaje = error.response?.data?.msg || 'No se pudo consultar el detalle del empeño.'
        await Swal.fire('Error', mensaje, 'error')
      } finally {
        this.cargando = false
      }
    },

    async entregarJoyas() {
      if (this.entregando) return
      const confirmacion = await Swal.fire({
        title: '¿Entregar las joyas?',
        text: 'Se entregarán al cliente todas las joyas que siguen en custodia.',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, entregar',
        cancelButtonText: 'Cancelar'
      })
      if (!confirmacion.isConfirmed) return

      this.entregando = true
      try {
        const { data } = await empenoService.entregarArticulos({
          idEmpresa: this.idEmpresaRuta,
          idEmpeno: Number(this.$route.params.EmpenoId),
          FechaEntrega: null
        })
        await Swal.fire('Éxito', data.msg || 'Joyas entregadas', 'success')
        await this.consultarDetalle()
      } catch (error) {
        const mensaje = error.response?.data?.msg || 'No se pudieron entregar las joyas'
        await Swal.fire('Error', mensaje, 'error')
      } finally {
        this.entregando = false
      }
    },

    // Reimprime el contrato con el empeño ya cargado (/getidempeno, misma forma que /newempeno).
    // Las clausulas son las del empeño (empClausulas, copia congelada al crearlo), NO las de la
    // configuracion CLAUCONTEMPENO. Empresa completa y celular/direccion del cliente se consultan
    // aparte; si fallan, el contrato sale igual con lo que haya.
    async imprimirContrato() {
      if (this.imprimiendo || !this.empeno) return
      const idEmpresa = this.idEmpresaRuta
      const empeno = this.empeno
      this.imprimiendo = true
      try {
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
            const { data } = await terceroService.getById({ idEmpresa, idTercero })
            cliente = {
              Celular: data?.data?.terCelular || '',
              Direccion: data?.data?.terDireccion || ''
            }
          } catch {
            // sin celular ni direccion
          }
        }

        await generarPdfEmpeno({ empeno, empresa, cliente })
      } catch (error) {
        Swal.fire('Error', `No se pudo generar el contrato: ${error.message || 'Error desconocido'}`, 'error')
      } finally {
        this.imprimiendo = false
      }
    },

    // Reimprime el recibo de un pago (la misma tablilla que sale al pagar). El recibo es del
    // ULTIMO pago de la lista que recibe, asi que se pasan los pagos hasta ese: la tabla de cuotas
    // y el saldo quedan como estaban cuando se hizo ese pago.
    // formato: 'carta' (tablilla de pagos) o 80 / 50 (tirilla de ese ancho en mm)
    async imprimirRecibo(indice, formato = 'carta') {
      const pago = this.pagos[indice]
      if (!pago || this.imprimiendoReciboId !== null) return
      const idEmpresa = this.idEmpresaRuta
      this.imprimiendoReciboId = pago.emppagoId
      try {
        let empresa = this.authStore.empresaActual || {}
        try {
          empresa = await this.authStore.obtenerDatosEmpresa(idEmpresa)
        } catch {
          // se usan los datos de la sesion
        }
        const parametros = {
          empeno: this.empeno,
          pagos: this.pagos.slice(0, indice + 1),
          periodos: this.periodos,
          empresa
        }
        if (formato === 'carta') await generarReciboPagoEmpeno(parametros)
        else generarTirillaPagoEmpeno({ ...parametros, anchoMm: formato })
      } catch (error) {
        Swal.fire('Error', `No se pudo generar el recibo: ${error.message || 'Error desconocido'}`, 'error')
      } finally {
        this.imprimiendoReciboId = null
      }
    },

    volver() {
      this.$router.push({ name: 'Empenos' })
    },

    formatearFecha(valor) {
      if (!valor) return '-'
      const partes = String(valor).slice(0, 10).split('-')
      if (partes.length !== 3) return '-'
      const [anio, mes, dia] = partes.map(Number)
      if (!anio || !mes || !dia) return '-'
      return new Date(anio, mes - 1, dia).toLocaleDateString('es-CO')
    },

    formatearFechaHora(valor) {
      if (!valor) return '-'
      const fecha = new Date(valor)
      if (Number.isNaN(fecha.getTime())) return '-'
      return fecha.toLocaleString('es-CO')
    },

    formatearNumero(valor) {
      if (valor === null || valor === undefined || valor === '') return '-'
      const numero = Number(valor)
      if (!Number.isFinite(numero)) return String(valor)
      return numero.toLocaleString('es-CO', { maximumFractionDigits: 2 })
    },

    formatearCantidad(valor) {
      if (valor === null || valor === undefined || valor === '') return '-'
      const numero = Number(valor)
      if (!Number.isFinite(numero)) return String(valor)
      return numero.toLocaleString('es-CO', { maximumFractionDigits: 4 })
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

    formatearTasa(valor) {
      if (valor === null || valor === undefined || valor === '') return '-'
      const numero = Number(valor)
      if (!Number.isFinite(numero)) return String(valor)
      return `${numero.toLocaleString('es-CO', { maximumFractionDigits: 2 })} %`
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
.dato-financiero {
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  padding-bottom: 0.75rem;
}

.dato-financiero:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.dato-etiqueta {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  font-size: 0.75rem;
  margin-bottom: 0.15rem;
}

.tabla-contenedor {
  overflow-x: auto;
}

.clausulas {
  white-space: pre-line;
  word-break: break-word;
}

.tabla-detalle :deep(.v-table__wrapper > table > thead > tr > th) {
  background-color: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
  font-weight: 600;
  white-space: nowrap;
  border-bottom: none;
}

.tabla-detalle :deep(.v-table__wrapper > table > tbody > tr > td) {
  white-space: nowrap;
}
</style>
