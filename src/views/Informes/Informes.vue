<template>
  <v-container fluid class="pa-6">
    <h1 class="text-h5 mb-4">Informes</h1>

    <v-card class="pa-4" max-width="760" elevation="1">
      <v-select
        v-model="tipoInforme"
        :items="opcionesInforme"
        item-title="texto"
        item-value="valor"
        :item-props="propsOpcion"
        label="Informe"
        variant="outlined"
        density="compact"
        class="mb-2"
      />

      <v-row dense>
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="fechaInicio"
            label="Fecha desde"
            type="date"
            :disabled="!fechasHabilitadas"
            variant="outlined"
            density="compact"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="fechaFin"
            label="Fecha hasta"
            type="date"
            :disabled="!fechasHabilitadas"
            variant="outlined"
            density="compact"
            hide-details
          />
        </v-col>
      </v-row>

      <template v-if="usaFiltrosKardex">
        <div class="d-flex align-center ga-2 mt-4">
          <v-btn
            icon="mdi-magnify"
            variant="tonal"
            color="primary"
            title="Buscar artículo"
            aria-label="Buscar artículo"
            @click="abrirDialogArticulo"
          />
          <v-text-field
            :model-value="textoArticulo"
            label="Artículo"
            placeholder="Seleccione un artículo"
            readonly
            variant="outlined"
            density="compact"
            hide-details
            class="flex-grow-1"
            @click="abrirDialogArticulo"
          />
        </div>

        <v-row dense align="center" class="mt-2">
          <v-col cols="12" sm="6">
            <v-select
              v-model="filtrosKardex.idBodega"
              :items="bodegas"
              item-title="Nombre"
              item-value="Id"
              label="Bodega"
              :loading="cargandoBodegas"
              variant="outlined"
              density="compact"
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-checkbox
              v-model="filtrosKardex.historico"
              label="Histórico completo"
              density="compact"
              hide-details
            />
          </v-col>
        </v-row>

        <div class="text-caption text-medium-emphasis mt-2">
          <template v-if="filtrosKardex.historico">
            Desde el primer movimiento del artículo, sin fechas: el saldo de la última fila es la
            existencia del artículo (o de la bodega elegida).
          </template>
          <template v-else>
            El saldo arranca en cero en la fecha desde: es el saldo dentro del rango, no la existencia.
            Aquí el rango no tiene tope de días.
          </template>
        </div>
      </template>

      <v-row v-show="usaFiltrosExistencias" dense class="mt-2">
        <v-col cols="12">
          <v-text-field
            v-model="filtrosExistencias.textoFiltro"
            label="Buscar (nombre o SKU)"
            :disabled="!usaFiltrosExistencias"
            maxlength="150"
            clearable
            variant="outlined"
            density="compact"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="6">
          <v-select
            v-model="filtrosExistencias.idBodega"
            :items="bodegas"
            item-title="Nombre"
            item-value="Id"
            label="Bodega"
            :loading="cargandoBodegas"
            :disabled="!usaFiltrosExistencias"
            variant="outlined"
            density="compact"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="6">
          <v-select
            v-model="filtrosExistencias.BolsaEstado"
            :items="opcionesBolsaEstado"
            item-title="texto"
            item-value="valor"
            label="Estado"
            :disabled="!usaFiltrosExistencias"
            variant="outlined"
            density="compact"
            hide-details
          />
        </v-col>
      </v-row>

      <v-row v-if="usaFiltrosPrestamos" dense class="mt-2">
        <v-col cols="12" sm="6">
          <v-select
            v-model="filtrosPrestamos.estadoFiltro"
            :items="opcionesEstadoPrestamo"
            item-title="texto"
            item-value="valor"
            label="Estado"
            variant="outlined"
            density="compact"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="6">
          <v-select
            v-model="filtrosPrestamos.tipoFiltro"
            :items="opcionesTipoPrestamo"
            item-title="texto"
            item-value="valor"
            label="Tipo"
            variant="outlined"
            density="compact"
            hide-details
          />
        </v-col>
      </v-row>

      <v-row v-if="filtrosEstado" dense class="mt-2">
        <v-col cols="12" sm="4">
          <v-select
            v-model="filtrosDocumento.EstadoPago"
            :items="opcionesEstadoPago"
            item-title="texto"
            item-value="valor"
            label="Estado de pago"
            variant="outlined"
            density="compact"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="4">
          <v-select
            v-model="filtrosDocumento.EstadoInventario"
            :items="opcionesEstadoInventario"
            item-title="texto"
            item-value="valor"
            label="Estado de inventario"
            variant="outlined"
            density="compact"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="4">
          <v-select
            v-model="filtrosDocumento.tipo"
            :items="filtrosEstado.opcionesTipo"
            item-title="texto"
            item-value="valor"
            :label="filtrosEstado.etiquetaTipo"
            variant="outlined"
            density="compact"
            hide-details
          />
        </v-col>
      </v-row>

      <div v-if="informeActual?.usaFechas && !informeActual?.sinTopeDias" class="text-caption text-medium-emphasis mt-2">
        El rango de fechas es obligatorio y no puede superar los 94 días.
      </div>

      <v-alert v-if="!esAdministrador" type="info" variant="tonal" class="mt-4">
        Solo un administrador puede descargar informes.
      </v-alert>

      <div class="d-flex justify-end mt-4">
        <v-btn
          color="primary"
          prepend-icon="mdi-download"
          :loading="descargando"
          :disabled="!esAdministrador || !informeActual?.descargar"
          @click="descargar"
        >
          Descargar CSV
        </v-btn>
      </div>
    </v-card>

    <ArticulosSeleccionar
      v-model="dialogArticulo"
      :id-empresa="idEmpresa"
      @seleccionar="seleccionarArticulo"
    />
  </v-container>
</template>

<script>
import Swal from 'sweetalert2'
import ventasService from '@/services/ventasService'
import pagoService from '@/services/pagoService'
import gastosService from '@/services/gastosService'
import compraService from '@/services/compraService'
import movimientoCajaService from '@/services/movimientoCajaService'
import movimientoService from '@/services/movimientoService'
import existenciaService from '@/services/existenciaService'
import bodegaService from '@/services/bodegaService'
import terceroService from '@/services/terceroService'
import empenoService from '@/services/empenoService'
import prestamoService from '@/services/prestamoService'
import { ESTADOS_PRESTAMO, TIPOS_PRESTAMO } from '@/views/Prestamos/prestamosComun'
import { useAuthStore } from '@/stores/auth'
import { descargarCsv, nombreDesdeContentDisposition, conSufijoAleatorio } from '@/utils/descargarCsv'
import ArticulosSeleccionar from '@/components/common/ArticulosSeleccionar.vue'

function aFechaIso(fecha) {
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

function diasInclusivos(fechaInicio, fechaFin) {
  const convertir = (valor) => {
    const [anio, mes, dia] = valor.split('-').map(Number)
    return Date.UTC(anio, mes - 1, dia)
  }
  return Math.floor((convertir(fechaFin) - convertir(fechaInicio)) / 86400000) + 1
}

// Filtros opcionales de los CSV de ventas y compras (y sus articulos).
// '' = todas; el backend responde 400 a "TODOS", asi que nunca se manda.
const FILTROS_VENTA = {
  campoTipo: 'TipoVenta',
  etiquetaTipo: 'Tipo de venta',
  opcionesTipo: [
    { valor: '', texto: 'Todas' },
    { valor: 'CONTADO', texto: 'Contado' },
    { valor: 'POR_ABONO', texto: 'Por abono' },
    { valor: 'CREDITO', texto: 'Crédito' }
  ]
}

const FILTROS_COMPRA = {
  campoTipo: 'TipoCompra',
  etiquetaTipo: 'Tipo de compra',
  opcionesTipo: [
    { valor: '', texto: 'Todas' },
    { valor: 'CONTADO', texto: 'Contado' },
    { valor: 'CREDITO', texto: 'Crédito' }
  ]
}

// Cada informe llama a su propia ruta con sus propios datos.
// descargar: null mientras el backend no tenga la ruta; la opcion queda deshabilitada.
const INFORMES = [
  {
    valor: 'VENTA',
    texto: 'Ventas',
    usaFechas: true,
    filtrosEstado: FILTROS_VENTA,
    descargar: (parametros) => ventasService.exportarCsv(parametros),
    nombreArchivo: ({ fechaInicio, fechaFin }) => `ventas_${fechaInicio}_${fechaFin}.csv`
  },
  {
    valor: 'VENTAARTICULOS',
    texto: 'Ventas artículos',
    usaFechas: true,
    filtrosEstado: FILTROS_VENTA,
    descargar: (parametros) => ventasService.exportarArticulosCsv(parametros),
    nombreArchivo: ({ fechaInicio, fechaFin }) => `ventas_articulos_${fechaInicio}_${fechaFin}.csv`
  },
  {
    valor: 'COMPRAS',
    texto: 'Compras',
    usaFechas: true,
    filtrosEstado: FILTROS_COMPRA,
    descargar: (parametros) => compraService.exportarCsv(parametros),
    nombreArchivo: ({ fechaInicio, fechaFin }) => `compras_${fechaInicio}_${fechaFin}.csv`
  },
  {
    valor: 'COMPRAS_ARTICULOS',
    texto: 'Compras artículos',
    usaFechas: true,
    filtrosEstado: FILTROS_COMPRA,
    descargar: (parametros) => compraService.exportarArticulosCsv(parametros),
    nombreArchivo: ({ fechaInicio, fechaFin }) => `compras_articulos_${fechaInicio}_${fechaFin}.csv`
  },
  {
    valor: 'EMPENOS',
    texto: 'Empeños',
    usaFechas: true,
    // El informe solo lee: sin poner al dia los periodos los intereses pendientes salen bajos
    antesDeDescargar: ({ idEmpresa }) => empenoService.actualizarPeriodos({ idEmpresa }),
    errorAntes: 'No se pudieron actualizar los periodos antes del informe',
    descargar: ({ idEmpresa, fechaInicio, fechaFin }) =>
      empenoService.exportarCsv({ idEmpresa, fechaInicio, fechaFin }),
    nombreArchivo: ({ fechaInicio, fechaFin }) => `empenos_${fechaInicio}_${fechaFin}.csv`
  },
  {
    valor: 'EMPENOSARTICULOS',
    texto: 'Empeños artículos',
    usaFechas: true,
    descargar: ({ idEmpresa, fechaInicio, fechaFin }) =>
      empenoService.exportarArticulosCsv({ idEmpresa, fechaInicio, fechaFin }),
    nombreArchivo: ({ fechaInicio, fechaFin }) => `empenos_articulos_${fechaInicio}_${fechaFin}.csv`
  },
  {
    valor: 'EMPENOSCUSTODIA',
    texto: 'En custodia',
    usaFechas: false,
    descargar: ({ idEmpresa }) => empenoService.exportarCustodiaCsv({ idEmpresa }),
    nombreArchivo: () => `empenos_custodia_${aFechaIso(new Date())}.csv`
  },
  {
    valor: 'PRESTAMOS',
    texto: 'Préstamos',
    usaFechas: true,
    usaFiltrosPrestamos: true,
    // Nada pasa a VENCIDO solo: sin esta llamada el informe saldria con estados viejos
    antesDeDescargar: ({ idEmpresa }) => prestamoService.actualizarVencidos({ idEmpresa }),
    errorAntes: 'No se pudieron actualizar los préstamos vencidos antes del informe',
    descargar: (parametros) => prestamoService.exportarCsv(parametros),
    nombreArchivo: ({ fechaInicio, fechaFin }) => `prestamos_${fechaInicio}_${fechaFin}.csv`
  },
  {
    valor: 'PAGOS',
    texto: 'Pagos',
    usaFechas: true,
    descargar: ({ idEmpresa, fechaInicio, fechaFin }) =>
      pagoService.exportarCsv({ idEmpresa, fechaInicio, fechaFin }),
    nombreArchivo: ({ fechaInicio, fechaFin }) => `pagos_${fechaInicio}_${fechaFin}.csv`
  },
  {
    valor: 'GASTOS',
    texto: 'Gastos',
    usaFechas: true,
    descargar: ({ idEmpresa, fechaInicio, fechaFin }) =>
      gastosService.exportarCsv({ idEmpresa, fechaInicio, fechaFin }),
    nombreArchivo: ({ fechaInicio, fechaFin }) => `gastos_${fechaInicio}_${fechaFin}.csv`
  },
  {
    valor: 'MOVIMIENTOSCAJA',
    texto: 'Movimientos de caja',
    usaFechas: true,
    descargar: ({ idEmpresa, fechaInicio, fechaFin }) =>
      movimientoCajaService.exportarCsv({ idEmpresa, fechaInicio, fechaFin }),
    nombreArchivo: ({ fechaInicio, fechaFin }) => `movimientos_caja_${fechaInicio}_${fechaFin}.csv`
  },
  {
    valor: 'MOVIMIENTOSINVENTARIO',
    texto: 'Movimientos de inventario por periodo',
    usaFechas: true,
    descargar: ({ idEmpresa, fechaInicio, fechaFin }) =>
      movimientoService.exportarCsv({ idEmpresa, fechaInicio, fechaFin }),
    nombreArchivo: ({ fechaInicio, fechaFin }) => `movimientos_${fechaInicio}_${fechaFin}.csv`
  },
  {
    valor: 'EXISTENCIAS',
    texto: 'Existencias',
    usaFechas: false,
    usaFiltrosExistencias: true,
    descargar: (parametros) => existenciaService.exportarCsv(parametros),
    nombreArchivo: () => `existencias_${aFechaIso(new Date())}.csv`
  },
  {
    valor: 'KARDEXARTICULO',
    texto: 'Kardex por artículo',
    // Fechas obligatorias salvo con historico; sin tope de dias (es de un solo articulo)
    usaFechas: true,
    sinTopeDias: true,
    usaFiltrosKardex: true,
    descargar: (parametros) => movimientoService.exportarKardexCsv(parametros),
    nombreArchivo: ({ idArticulo, historico, fechaInicio, fechaFin }) =>
      historico
        ? `kardex_${idArticulo}_historico.csv`
        : `kardex_${idArticulo}_${fechaInicio}_${fechaFin}.csv`
  },
  {
    valor: 'TERCEROS',
    texto: 'Terceros',
    usaFechas: false,
    descargar: ({ idEmpresa }) => terceroService.exportarCsv({ idEmpresa }),
    nombreArchivo: () => `terceros_${aFechaIso(new Date())}.csv`
  }
]

export default {
  name: 'Informes',

  components: { ArticulosSeleccionar },

  data() {
    const hoy = new Date()
    return {
      tipoInforme: 'VENTA',
      fechaInicio: aFechaIso(new Date(hoy.getFullYear(), hoy.getMonth(), 1)),
      fechaFin: aFechaIso(hoy),
      articuloSeleccionado: null,
      dialogArticulo: false,
      filtrosKardex: {
        idBodega: 0,
        historico: false
      },
      descargando: false,
      opcionesInforme: INFORMES,

      bodegas: [{ Id: 0, Nombre: 'Todas' }],
      cargandoBodegas: false,
      bodegasCargadas: false,
      filtrosExistencias: {
        textoFiltro: '',
        idBodega: 0,
        BolsaEstado: ''
      },
      opcionesBolsaEstado: [
        { valor: '', texto: 'Todas' },
        { valor: 'DISPONIBLE', texto: 'Disponible' },
        { valor: 'RESERVADO', texto: 'Reservado' },
        { valor: 'PRESTADO_A_TALLER', texto: 'Prestado a taller' },
        { valor: 'RECIBIDO_DE_TALLER', texto: 'Recibido de taller' },
        { valor: 'EN_GARANTIA_EMPENO', texto: 'En garantía/empeño' },
        { valor: 'EN_REPARACION', texto: 'En reparación' }
      ],

      filtrosDocumento: {
        EstadoPago: '',
        EstadoInventario: '',
        tipo: ''
      },
      opcionesEstadoPago: [
        { valor: '', texto: 'Todos' },
        { valor: 'PENDIENTE', texto: 'Pendiente' },
        { valor: 'PARCIAL', texto: 'Parcial' },
        { valor: 'COMPLETO', texto: 'Completo' }
      ],
      opcionesEstadoInventario: [
        { valor: '', texto: 'Todos' },
        { valor: 'PENDIENTE', texto: 'Pendiente' },
        { valor: 'COMPLETO', texto: 'Completo' }
      ],

      filtrosPrestamos: {
        estadoFiltro: 'TODOS',
        tipoFiltro: 'TODOS'
      },
      opcionesEstadoPrestamo: [{ valor: 'TODOS', texto: 'Todos' }, ...ESTADOS_PRESTAMO],
      opcionesTipoPrestamo: [{ valor: 'TODOS', texto: 'Todos' }, ...TIPOS_PRESTAMO]
    }
  },

  computed: {
    authStore() {
      return useAuthStore()
    },
    idEmpresa() {
      return this.authStore.empresaSeleccionada
    },
    esAdministrador() {
      return this.authStore.rol === 'ADMINISTRADOR'
    },
    informeActual() {
      return INFORMES.find((informe) => informe.valor === this.tipoInforme) || null
    },
    usaFiltrosExistencias() {
      return !!this.informeActual?.usaFiltrosExistencias
    },
    usaFiltrosKardex() {
      return !!this.informeActual?.usaFiltrosKardex
    },
    usaBodegas() {
      return this.usaFiltrosExistencias || this.usaFiltrosKardex
    },
    fechasHabilitadas() {
      if (!this.informeActual?.usaFechas) return false
      return !(this.usaFiltrosKardex && this.filtrosKardex.historico)
    },
    textoArticulo() {
      const art = this.articuloSeleccionado
      if (!art) return ''
      return [art.artSKU, art.artNombre, art.artPropiedades].filter(Boolean).join(' - ')
    },
    usaFiltrosPrestamos() {
      return !!this.informeActual?.usaFiltrosPrestamos
    },
    filtrosEstado() {
      return this.informeActual?.filtrosEstado || null
    }
  },

  watch: {
    idEmpresa() {
      this.articuloSeleccionado = null
      // Las bodegas son de la empresa: se vuelven a pedir la proxima vez que se usen
      this.bodegas = [{ Id: 0, Nombre: 'Todas' }]
      this.filtrosExistencias.idBodega = 0
      this.filtrosKardex.idBodega = 0
      this.bodegasCargadas = false
      if (this.usaBodegas) this.cargarBodegas()
    },
    filtrosEstado(filtros) {
      // POR_ABONO solo existe en ventas: si el tipo elegido no aplica al nuevo informe, vuelve a "Todas"
      if (filtros && !filtros.opcionesTipo.some((opcion) => opcion.valor === this.filtrosDocumento.tipo)) {
        this.filtrosDocumento.tipo = ''
      }
    },
    usaBodegas(usa) {
      if (usa && !this.bodegasCargadas) this.cargarBodegas()
    }
  },

  methods: {
    async cargarBodegas() {
      if (!this.idEmpresa) return
      this.cargandoBodegas = true
      try {
        const { data } = await bodegaService.getActivas({ idEmpresa: this.idEmpresa })
        this.bodegas = [{ Id: 0, Nombre: 'Todas' }, ...(data.data || [])]
        this.bodegasCargadas = true
      } catch (error) {
        const mensaje = error.response?.data?.msg || 'No se pudo cargar la lista de bodegas'
        Swal.fire('Error', mensaje, 'error')
      } finally {
        this.cargandoBodegas = false
      }
    },

    propsOpcion(informe) {
      return { disabled: !informe.descargar }
    },

    abrirDialogArticulo() {
      if (!this.idEmpresa) {
        Swal.fire('Atención', 'Seleccione una empresa en la barra superior', 'warning')
        return
      }
      this.dialogArticulo = true
    },

    seleccionarArticulo(articulo) {
      this.articuloSeleccionado = articulo
    },

    async descargar() {
      const informe = this.informeActual
      if (!informe?.descargar) return

      if (!this.idEmpresa) {
        Swal.fire('Atención', 'Seleccione una empresa en la barra superior', 'warning')
        return
      }

      const parametros = { idEmpresa: Number(this.idEmpresa) }

      if (informe.usaFiltrosKardex) {
        if (!this.articuloSeleccionado) {
          await Swal.fire('Atención', 'Seleccione un artículo', 'warning')
          return
        }
        parametros.idArticulo = Number(this.articuloSeleccionado.artId)
        // 0 = todas las bodegas; historico tiene que ser booleano real
        parametros.idBodega = this.filtrosKardex.idBodega || null
        parametros.historico = this.filtrosKardex.historico === true
      }

      // Con historico el backend no pide fechas (y si vienen las ignora)
      if (informe.usaFechas && !parametros.historico) {
        if (!this.fechaInicio || !this.fechaFin) {
          await Swal.fire('Atención', 'Las dos fechas son obligatorias', 'warning')
          return
        }
        const cantidadDias = diasInclusivos(this.fechaInicio, this.fechaFin)
        if (cantidadDias < 1) {
          await Swal.fire('Atención', 'La fecha inicial no puede ser mayor que la fecha final', 'warning')
          return
        }
        if (!informe.sinTopeDias && cantidadDias > 94) {
          await Swal.fire('Atención', 'El rango de fechas no puede superar los 94 días', 'warning')
          return
        }
        parametros.fechaInicio = this.fechaInicio
        parametros.fechaFin = this.fechaFin
      }

      if (informe.usaFiltrosPrestamos) {
        parametros.estadoFiltro = this.filtrosPrestamos.estadoFiltro
        parametros.tipoFiltro = this.filtrosPrestamos.tipoFiltro
      }

      if (informe.filtrosEstado) {
        parametros.EstadoPago = this.filtrosDocumento.EstadoPago || ''
        parametros.EstadoInventario = this.filtrosDocumento.EstadoInventario || ''
        parametros[informe.filtrosEstado.campoTipo] = this.filtrosDocumento.tipo || ''
      }

      if (informe.usaFiltrosExistencias) {
        parametros.textoFiltro = this.filtrosExistencias.textoFiltro || ''
        parametros.BolsaEstado = this.filtrosExistencias.BolsaEstado || ''
        parametros.idBodega = this.filtrosExistencias.idBodega || 0
      }

      this.descargando = true
      if (informe.antesDeDescargar) {
        try {
          await informe.antesDeDescargar(parametros)
        } catch (error) {
          const respuesta = error.response?.data
          const detalle = respuesta?.msg || respuesta?.errors?.[0]?.msg
          Swal.fire(
            'Error',
            `${informe.errorAntes || 'No se pudo preparar el informe'}${detalle ? `: ${detalle}` : ''}`,
            'error'
          )
          this.descargando = false
          return
        }
      }
      try {
        const resp = await informe.descargar(parametros)
        // Los errores de validacion llegan como JSON aunque se pida un blob
        if (!(resp.headers['content-type'] || '').startsWith('text/csv')) {
          const error = JSON.parse(await resp.data.text())
          Swal.fire('Error', error.msg || 'No se pudo generar el informe', 'error')
          return
        }
        // El nombre lo pone el backend; si el CORS no deja leer la cabecera, el del front + 4 cifras
        const nombre =
          nombreDesdeContentDisposition(resp.headers['content-disposition']) ||
          conSufijoAleatorio(informe.nombreArchivo(parametros))
        descargarCsv(nombre, resp.data)
      } catch (error) {
        let mensaje = 'No se pudo generar el informe'
        try {
          mensaje = JSON.parse(await error.response.data.text()).msg || mensaje
        } catch {
          // la respuesta no era JSON; se deja el mensaje por defecto
        }
        Swal.fire('Error', mensaje, 'error')
      } finally {
        this.descargando = false
      }
    }
  }
}
</script>
