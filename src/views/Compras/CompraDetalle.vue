<template>
  <v-container fluid class="pa-6">
    <div class="d-flex align-center ga-3 mb-4">
      <v-btn icon="mdi-arrow-left" variant="tonal" size="small" @click="$router.back()" />
      <div class="flex-grow-1">
        <h1 class="text-h5">
          Compra {{ compra ? '#' + compra.compraId : '' }}
          <v-chip
            v-if="compra"
            :color="esActiva ? 'success' : 'error'"
            size="small"
            variant="tonal"
            class="ml-2"
          >
            {{ esActiva ? 'Activa' : 'Anulada' }}
          </v-chip>
        </h1>
        <p class="text-body-2 text-medium-emphasis mb-0">
          Una compra no se edita: la única operación correctiva es anularla.
        </p>
      </div>

    </div>

    <div class="d-flex align-center ga-3 mb-4">
      <v-row dense>
        <v-col cols="12" md="4">
          <v-btn
            v-if="compra"
            variant="tonal"
            prepend-icon="mdi-printer"
            :loading="imprimiendo"
            @click="imprimir"
          >
            Imprimir
          </v-btn>
        </v-col>
      
        <v-col cols="12" md="4">
          <v-btn
            v-if="compra && esCredito && esActiva"
            variant="tonal"
            prepend-icon="mdi-cash-sync"
            @click="abrirCredito"
          >
            Cambiar cuota
          </v-btn>
        </v-col>

        <v-col cols="12" md="4">
          <v-btn
            v-if="compra && esActiva"
            color="error"
            variant="flat"
            prepend-icon="mdi-cancel"
            :loading="anulando"
            @click="anular"
          >
            Anular compra
          </v-btn>
        </v-col>
      </v-row>
          
     
    </div>

    <div class="d-flex align-center ga-3 mb-4">
       <v-row dense>
        <v-col cols="12" md="4">
          <v-btn
            v-if="compra && esActiva"
            variant="tonal"
            prepend-icon="mdi-cash-multiple"
            @click="abrirEstadoPago"
          >
            Cambiar Estado Pago
          </v-btn>
        </v-col>

        <v-col cols="12" md="4">
          <v-btn
            v-if="compra  && esActiva"
            variant="tonal"
            prepend-icon="mdi-invoice-send"
            @click="abrirEstadoInventario"
          >
            Cambiar Estado inventario
          </v-btn>
        </v-col>

        <!-- COMPRA solo vincula el gasto (flete...). CUOTA_COMPRA ademas mueve la cartera: solo en
             credito y sin estar COMPLETA, igual que valida el backend. Los dos exigen compra activa. -->
        <v-col cols="12" md="4">
          <v-menu v-if="compra && esActiva && puedePagarCuota">
            <template #activator="{ props }">
              <v-btn v-bind="props" variant="tonal" prepend-icon="mdi-receipt-text-plus" append-icon="mdi-menu-down">
                Nuevo gasto
              </v-btn>
            </template>
            <v-list density="compact">
              <v-list-item prepend-icon="mdi-receipt-text-outline" title="Gasto de la compra" @click="nuevoGasto('COMPRA')" />
              <v-list-item prepend-icon="mdi-cash-check" title="Pago de cuota" @click="nuevoGasto('CUOTA_COMPRA')" />
            </v-list>
          </v-menu>
          <v-btn
            v-else-if="compra && esActiva"
            variant="tonal"
            prepend-icon="mdi-receipt-text-plus"
            @click="nuevoGasto('COMPRA')"
          >
            Nuevo gasto
          </v-btn>
        </v-col>

      </v-row>
    </div>


    <div v-if="cargando" class="text-center py-12">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <template v-else-if="compra">
      <v-card class="pa-6 mb-4" elevation="1">
        <div class="text-subtitle-2 mb-3">Cabecera</div>

        <v-row dense>
          <v-col cols="12" md="6">
            <div class="campo">
              <span class="campo-rotulo">Fecha:</span>
              <span>{{ formatearFecha(compra.compraFecha) }}</span>
            </div>
            <div class="campo">
              <span class="campo-rotulo">Documento de soporte:</span>
              <span>{{ compra.compraDocumentoSoporte || '-' }}</span>
            </div>
            <div class="campo">
              <span class="campo-rotulo">Tipo de compra:</span>
              <span>{{ compra.compraTipoCompra }}</span>
            </div>
          </v-col>
          <v-col cols="12" md="6">
            <div class="campo">
              <span class="campo-rotulo">Estado de pago:</span>
              <span>{{ compra.compraEstadoPago }}</span>
            </div>
            <div class="campo">
              <span class="campo-rotulo">Estado de inventario:</span>
              <span>{{ compra.compraEstadoInventario }}</span>
            </div>
          </v-col>
        </v-row>

        <v-divider class="my-4" />

        <div class="campo">
          <span class="campo-rotulo">Tercero:</span>
          <span>{{ terceroCompleto }}</span>
        </div>

        <v-divider class="my-4" />

        <v-row v-if="esCredito" dense>
          <v-col cols="12" sm="4">
            <div class="campo">
              <span class="campo-rotulo">Número cuotas:</span>
              <span>{{ compra.compraNumeroCuotas ?? '-' }}</span>
            </div>
          </v-col>
          <v-col cols="12" sm="4">
            <div class="campo">
              <span class="campo-rotulo">Valor cuota:</span>
              <span>
                {{ compra.compraValorCuota === null || compra.compraValorCuota === undefined
                  ? 'Valores distintos (ver detalle)'
                  : formatearMoneda(compra.compraValorCuota) }}
              </span>
            </div>
          </v-col>
          <v-col cols="12" sm="4">
            <div class="campo">
              <span class="campo-rotulo">Fecha compromiso:</span>
              <span>{{ compra.compraFechaCompromiso ? formatearFecha(compra.compraFechaCompromiso) : '-' }}</span>
            </div>
          </v-col>
        </v-row>
      </v-card>

      <v-card class="pa-6 mb-4" elevation="1">
        <div class="text-subtitle-2 mb-3">Artículos comprados</div>
        <div style="overflow-x: auto;">
          <v-table density="compact" class="tabla-listado">
            <thead>
              <tr>
                <th>Artículo</th>
                <th>Bodega</th>
                <th class="text-end">Cantidad</th>
                <th class="text-end">Costo unidad</th>
                <th class="text-end">Costo total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!lineas.length">
                <td colspan="5" class="text-center py-6 text-medium-emphasis">
                  Esta compra no tiene líneas
                </td>
              </tr>
              <tr v-for="(linea, i) in lineas" :key="i">
                <td>{{ linea.detArticuloNombre }}</td>
                <td>{{ linea.detBodegaNombre }}</td>
                <td class="text-end">{{ linea.detCantidad }}</td>
                <td class="text-end">{{ formatearMoneda(linea.detCostoUnidad) }}</td>
                <td class="text-end">{{ formatearMoneda(totalLinea(linea)) }}</td>
              </tr>
            </tbody>
          </v-table>
        </div>
      </v-card>

      <v-card class="pa-6 mb-4" elevation="1" aria-label="Resumen de la compra">
        <div class="d-flex justify-end">
          <div class="resumen-montos">
            <div class="text-subtitle-2 mb-2 text-end">Resumen de la compra</div>
            <div class="resumen-montos__fila">
              <span>Subtotal</span>
              <span class="resumen-montos__valor">{{ formatearMoneda(compra.compraSubtotal) }}</span>
            </div>
            <div class="resumen-montos__fila">
              <span>Descuento</span>
              <span class="resumen-montos__valor">{{ formatearMoneda(compra.compraDescuento) }}</span>
            </div>
            <div class="resumen-montos__fila">
              <span>Cancelado</span>
              <span class="resumen-montos__valor">{{ formatearMoneda(compra.compraCancelado) }}</span>
            </div>
            <div class="resumen-montos__fila">
              <span>Saldo</span>
              <span class="resumen-montos__valor">{{ formatearMoneda(compra.compraSaldo) }}</span>
            </div>
          </div>
        </div>
      </v-card>
      <v-card v-if="esCredito" class="pa-6 mb-4" elevation="1">
        <div class="d-flex align-center justify-space-between mb-3">
          <span class="text-subtitle-2">Cuotas</span>
          <v-btn
            v-if="esActiva && numerosParaCrear.length"
            color="primary"
            variant="tonal"
            size="small"
            prepend-icon="mdi-plus"
            @click="abrirCuotaNueva"
          >
            Agregar cuota
          </v-btn>
        </div>
        <v-table density="compact" class="tabla-listado">
          <thead>
            <tr>
              <th style="width: 80px">N°</th>
              <th class="text-end">Valor</th>
              <th>Fecha de pago</th>
              <th class="text-center">Estado</th>
              <th v-if="esActiva" class="text-center" style="width: 120px">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!cuotas.length">
              <td :colspan="esActiva ? 5 : 4" class="text-center py-6 text-medium-emphasis">
                No hay cuotas registradas
              </td>
            </tr>
            <tr v-for="cuota in cuotas" :key="cuota.cuoId">
              <td>{{ cuota.cuoNumCuota }}</td>
              <td class="text-end">{{ formatearMoneda(cuota.cuoValorCuota) }}</td>
              <td>{{ cuota.cuoFechaPago ? formatearFecha(cuota.cuoFechaPago) : '-' }}</td>
              <td class="text-center">
                <v-chip
                  :color="cuota.cuoEstado === 'PAGADA' ? 'success' : 'grey'"
                  size="small"
                  variant="tonal"
                >
                  {{ etiquetaEstadoCuota(cuota.cuoEstado) }}
                </v-chip>
              </td>
              <td v-if="esActiva" class="text-center text-no-wrap">
                <v-btn
                  icon="mdi-pencil" size="small" variant="text"
                  title="Editar esta cuota" @click="abrirCuotaEdicion(cuota)"
                />
                <v-btn
                  icon="mdi-delete" size="small" variant="text"
                  title="Borrar esta cuota" @click="borrarCuota(cuota)"
                />
              </td>
            </tr>
          </tbody>
        </v-table>
        <p class="text-caption text-medium-emphasis mt-3 mb-0">
          Marcar una cuota como pagada no mueve caja ni recalcula el saldo de la compra: es un
          registro informativo. El movimiento de caja debe registrarse en el módulo correspondiente.
        </p>
      </v-card>

      <!-- "gastos" mezcla dos origenes: COMPRA (flete, empaque... no tocan el saldo) y CUOTA_COMPRA
           (pagos al proveedor, ya descontados de compraSaldo). Trae activos y anulados. -->
      <v-card class="pa-6 mb-4" elevation="1">
        <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3">
          <span class="text-subtitle-2">Gastos y pagos de la compra</span>
          <div class="d-flex align-center flex-wrap ga-4">
            <template v-if="gastos.length">
              <span class="text-body-2">
                Gastos activos: <strong>{{ formatearMoneda(totalGastosCompra) }}</strong>
              </span>
              <span v-if="esCredito" class="text-body-2">
                Pagos activos: <strong>{{ formatearMoneda(totalPagosCuota) }}</strong>
              </span>
            </template>
            <!-- Misma regla que el boton de la cabecera: compra activa; el pago de cuota solo en
                 credito sin estar COMPLETA (newgasto lo rechaza si no). -->
            <template v-if="esActiva">
              <v-btn
                color="primary"
                variant="tonal"
                size="small"
                prepend-icon="mdi-receipt-text-plus"
                @click="nuevoGasto('COMPRA')"
              >
                Agregar gasto
              </v-btn>
              <v-btn
                v-if="puedePagarCuota"
                color="primary"
                variant="tonal"
                size="small"
                prepend-icon="mdi-cash-check"
                @click="nuevoGasto('CUOTA_COMPRA')"
              >
                Registrar pago de cuota
              </v-btn>
            </template>
          </div>
        </div>
        <div style="overflow-x: auto;">
          <v-table density="compact" class="tabla-listado">
            <thead>
              <tr>
                <th>N.º</th>
                <th>Fecha</th>
                <th>Origen</th>
                <th>Tipo de gasto</th>
                <th>Descripción</th>
                <th>Método de pago</th>
                <th class="text-end">Monto</th>
                <th>Usuario</th>
                <th class="text-center">Estado</th>
                <th class="text-center" style="width: 56px"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!gastos.length">
                <td colspan="10" class="text-center py-6 text-medium-emphasis">
                  La compra no tiene gastos ni pagos registrados
                </td>
              </tr>
              <tr
                v-for="gasto in gastos"
                :key="gasto.gasId"
                :class="{ anulado: Number(gasto.gasEstado) === 0 }"
              >
                <td>{{ gasto.gasId }}</td>
                <td class="text-no-wrap">{{ formatearFechaHora(gasto.gasFecha) }}</td>
                <td>
                  <v-chip
                    :color="gasto.gasTipoOrigen === 'CUOTA_COMPRA' ? 'primary' : 'grey'"
                    size="small"
                    variant="tonal"
                  >
                    {{ gasto.gasTipoOrigen === 'CUOTA_COMPRA' ? 'Pago de cuota' : 'Gasto' }}
                  </v-chip>
                </td>
                <td>{{ gasto.gasTipoGasto || '-' }}</td>
                <td>{{ gasto.gasDescripcion || '-' }}</td>
                <td>{{ textoMetodoPago(gasto.gasMetodoPago) }}</td>
                <td class="text-end valor">{{ formatearMoneda(gasto.gasMonto) }}</td>
                <td>{{ gasto.gasUsuario || '-' }}</td>
                <td class="text-center">
                  <v-chip
                    :color="Number(gasto.gasEstado) === 0 ? 'error' : 'success'"
                    size="small"
                    variant="tonal"
                    :title="Number(gasto.gasEstado) === 0 ? textoAnulacionGasto(gasto) : ''"
                  >
                    {{ Number(gasto.gasEstado) === 0 ? 'Anulado' : 'Activo' }}
                  </v-chip>
                </td>
                <td class="text-center">
                  <v-btn
                    icon="mdi-eye"
                    size="small"
                    variant="text"
                    title="Ver el gasto"
                    @click="verGasto(gasto)"
                  />
                </td>
              </tr>
            </tbody>
          </v-table>
        </div>
        <p class="text-caption text-medium-emphasis mt-3 mb-0">
          Los gastos de la compra (flete, empaque...) no cambian el saldo. Los pagos de cuota sí: ya
          están descontados en el saldo del resumen.
        </p>
      </v-card>

      <!-- Copia congelada que el backend tomo de CLAUCONTCOMPRA al registrar la compra. null si en
           ese momento no existia, estaba inactiva o vacia (y en las compras anteriores). -->
      <v-card class="pa-6 mb-4" elevation="1">
        <div class="text-subtitle-2 mb-3">Cláusulas del contrato</div>
        <div v-if="clausulas" class="clausulas text-body-2">{{ clausulas }}</div>
        <div v-else class="text-body-2 text-medium-emphasis">
          Esta compra se registró sin cláusulas.
        </div>
      </v-card>

      <v-card v-if="!esActiva" class="pa-6 mb-4" elevation="1" color="error" variant="tonal">
        <div class="text-subtitle-2 mb-3">Anulación</div>
        <v-row dense>
          <v-col cols="12" sm="6">
            <div class="text-caption">Motivo</div>
            <div>{{ compra.compraMotivoAnulacion || '-' }}</div>
          </v-col>
          <v-col cols="12" sm="3">
            <div class="text-caption">Fecha</div>
            <div>{{ compra.compraFechaAnulacion ? formatearFecha(compra.compraFechaAnulacion) : '-' }}</div>
          </v-col>
          <v-col cols="12" sm="3">
            <div class="text-caption">Anulada por</div>
            <div>{{ compra.compraUsuarioAnulador || '-' }}</div>
          </v-col>
        </v-row>
      </v-card>
    </template>

   
    <v-dialog v-model="dialogNueva" max-width="520">
      <v-card class="pa-4">
        <div class="d-flex align-center justify-space-between mb-4">
          <span class="text-h6">Agregar cuota</span>
          <v-btn icon="mdi-close" variant="text" @click="dialogNueva = false" />
        </div>

        <v-select
          v-model="formNueva.NumCuota"
          :items="numerosParaCrear"
          label="Número de cuota"
          variant="outlined"
          density="comfortable"
          class="mb-2"
          hint="Sólo los números que aún no están registrados, hasta una cuota más de las pactadas"
          persistent-hint
        />

        <v-text-field
          v-model.number="formNueva.ValorCuota"
          label="Valor de la cuota"
          type="number"
          min="0"
          step="0.01"
          variant="outlined"
          density="comfortable"
          class="mb-2"
          hide-details
        />

        <v-text-field
          v-model="formNueva.FechaPago"
          label="Fecha de pago"
          type="date"
          clearable
          variant="outlined"
          density="comfortable"
          class="mb-2"
          hint="Puede quedar vacía"
          persistent-hint
        />

        <v-select
          v-model="formNueva.Estado"
          :items="opcionesEstadoCuota"
          item-title="texto"
          item-value="valor"
          label="Estado"
          variant="outlined"
          density="comfortable"
          class="mb-2"
          hide-details
        />

        <div class="d-flex justify-end ga-2 mt-4">
          <v-btn variant="outlined" @click="dialogNueva = false">Cancelar</v-btn>
          <v-btn color="primary" :loading="guardandoNueva" @click="crearCuota">Guardar</v-btn>
        </div>
      </v-card>
    </v-dialog>

    <v-dialog v-model="dialogEdicion" max-width="520">
      <v-card class="pa-4">
        <div class="d-flex align-center justify-space-between mb-4">
          <span class="text-h6">Editar cuota</span>
          <v-btn icon="mdi-close" variant="text" @click="dialogEdicion = false" />
        </div>

        <v-select
          v-model="formEdicion.NumCuota"
          :items="numerosParaEditar"
          label="Número de cuota"
          variant="outlined"
          density="comfortable"
          class="mb-2"
          hint="Los números libres de las cuotas pactadas, más el que la cuota ya tiene"
          persistent-hint
        />

        <v-text-field
          v-model.number="formEdicion.ValorCuota"
          label="Valor de la cuota"
          type="number" min="0" step="0.01"
          variant="outlined"
          density="comfortable"
          class="mb-2"
          hide-details
        />

        <v-text-field
          v-model="formEdicion.FechaPago"
          label="Fecha de pago"
          type="date"
          clearable
          variant="outlined"
          density="comfortable"
          class="mb-2"
          hint="Vaciarla borra la fecha registrada"
          persistent-hint
        />

        <v-select
          v-model="formEdicion.Estado"
          :items="opcionesEstadoCuota"
          item-title="texto"
          item-value="valor"
          label="Estado"
          variant="outlined"
          density="comfortable"
          class="mb-2"
          hide-details
        />

        <div class="d-flex justify-end ga-2 mt-4">
          <v-btn variant="outlined" @click="dialogEdicion = false">Cancelar</v-btn>
          <v-btn color="primary" :loading="guardandoEdicion" @click="editarCuota">Guardar</v-btn>
        </div>
      </v-card>
    </v-dialog>

    <v-dialog v-model="dialogCredito" max-width="520">
      <v-card class="pa-4">
        <div class="d-flex align-center justify-space-between mb-4">
          <span class="text-h6">Cambiar cuota</span>
          <v-btn icon="mdi-close" variant="text" @click="dialogCredito = false" />
        </div>

        <p class="text-caption text-medium-emphasis mb-4">
          Cambia el plan de cuotas de la cabecera: cuántas son y por cuánto. No toca las cuotas ya
          registradas en la tabla de abajo, ni mueve caja, ni recalcula el saldo.
        </p>

        <v-text-field
          v-model="formCredito.NumeroCuotas"
          label="Número de cuotas"
          type="number" min="1" step="1"
          clearable
          class="mb-2" variant="outlined" density="comfortable"
          hint="Vaciarlo deja la cabecera sin número de cuotas"
          persistent-hint
        />

        <v-text-field
          v-model="formCredito.ValorCuota"
          label="Valor de la cuota"
          type="number"  min="0" step="0.01"
          clearable
          class="mb-2" variant="outlined" density="comfortable"
          hint="Vaciarlo lo deja como «valores distintos»: cada cuota con el suyo"
          persistent-hint
        />

        <div class="d-flex justify-end ga-2 mt-4">
          <v-btn variant="outlined" @click="dialogCredito = false">Cancelar</v-btn>
          <v-btn color="primary" :loading="guardandoCredito" @click="guardarCredito">Guardar</v-btn>
        </div>
      </v-card>
    </v-dialog>

    <v-dialog v-model="dialogEstadoPago" max-width="520">
      <v-card class="pa-4">
        <div class="d-flex align-center justify-space-between mb-4">
          <span class="text-h6">Cambiar estado de pago</span>
          <v-btn icon="mdi-close" variant="text" @click="dialogEstadoPago = false" />
        </div>

        <p class="text-caption text-medium-emphasis mb-4">
          Cambiar el estado de pago de PENDIENTE por pagar a pago COMPLETO <br />
          Cambiar el estado de pago de PENDIENTE por pagar a pago PARCIAL <br />
          Cambiar el estado de pago de PARCIAL a pago COMPLETO <br />
          <span class="text-h6" >¿Esta seguro que desea cambiar el estado de pago?</span>
        </p>

        <v-select
          v-model="EstadoPago"
          :items="opcionesEstadoPago"
          label="Estado" item-value="valor" item-title="texto"
          class="mb-2" variant="outlined" density="comfortable"
          hide-details
        />

        <div class="d-flex justify-end ga-2 mt-4">
          <v-btn variant="outlined" @click="dialogEstadoPago = false">Cancelar</v-btn>
          <v-btn color="primary" :loading="guardandoEstadoPago" @click="guardarEstadoPago">Aceptar</v-btn>
        </div>

      </v-card>
    </v-dialog>

    <v-dialog v-model="dialogEstadoInvetario" max-width="520">
      <v-card class="pa-4">
        <div class="d-flex align-center justify-space-between mb-4">
          <span class="text-h6">Cambiar estado de inventario</span>
          <v-btn icon="mdi-close" variant="text" @click="dialogEstadoInvetario = false" />
        </div>

        <p class="text-caption text-medium-emphasis mb-4">
          Cambia el estado de inventario de PENDIENTE a COMPLETO se registran los artículos al sistema  <br />
          <span class="text-h6" >¿Esta seguro que desea cambiar el estado de inventario?</span>
        </p>

        <div class="d-flex justify-end ga-2 mt-4">
          <v-btn variant="outlined" @click="dialogEstadoInvetario = false">Cancelar</v-btn>
          <v-btn color="primary" :loading="guardandoEstadoInventario" @click="guardarEstadoInventario">Aceptar</v-btn>
        </div>

      </v-card>
    </v-dialog>

  </v-container>
</template>

<script>
import Swal from 'sweetalert2'
import compraService from '@/services/compraService'
import { imprimirContratoCompra } from '@/utils/contratoCompraPdf'
import { useAuthStore } from '@/stores/auth'

export default {
  name: 'CompraDetalle',

  data() {
    return {
      cargando: false,
      anulando: false,
      imprimiendo: false,
      compra: null,
      lineas: [],
      cuotas: [],
      gastos: [],
      dialogNueva: false,
      guardandoNueva: false,
      formNueva: { NumCuota: null, ValorCuota: null, FechaPago: null, Estado: 'PENDIENTE' },

      dialogEdicion: false,
      guardandoEdicion: false,
      // idCuota va DENTRO del formulario y no en una referencia a la fila: a updatecompracuota
      // solo le hace falta ese numero, y guardar el objeto entero deja una referencia viva a un
      // elemento de `cuotas` que cargar() reemplaza por otro distinto al recargar.
      formEdicion: {
        idCuota: null, NumCuota: null, ValorCuota: null, FechaPago: null, Estado: 'PENDIENTE'
      },

      numCuotaOriginal: null,
      
      dialogCredito: false,
      guardandoCredito: false,

      EstadoPago:'',
      dialogEstadoPago: false,
      guardandoEstadoPago: false,

      dialogEstadoInvetario: false,
      guardandoEstadoInventario: false,

      formCredito: { NumeroCuotas: null, ValorCuota: null },
      opcionesEstadoCuota: [
        { valor: 'PENDIENTE', texto: 'Pendiente' },
        { valor: 'PAGADA', texto: 'Pagada' }
      ],

      opcionesEstadoPago:[
        { valor: 'PARCIAL', texto: 'Parcial' },
        { valor: 'COMPLETO', texto: 'Completo' },
      ]
    }
  },

  computed: {
    authStore() {
      return useAuthStore()
    },

    idEmpresa() {
      return Number(this.$route.params.EmpId)
    },
    idCompra() {
      return Number(this.$route.params.ComId)
    },
    esActiva() {
      // compraEstado es 1 activa / 0 anulada. No es "pagada/pendiente".
      return this.compra?.compraEstado === 1
    },
    // Los anulados (gasEstado 0) no suman. Los dos origenes se totalizan aparte porque solo
    // CUOTA_COMPRA baja el saldo.
    totalGastosCompra() {
      return this.sumarGastosActivos('COMPRA')
    },
    totalPagosCuota() {
      return this.sumarGastosActivos('CUOTA_COMPRA')
    },
    clausulas() {
      return String(this.compra?.compraClausulas ?? '').trim()
    },
    esCredito() {
      return this.compra?.compraTipoCompra === 'CREDITO'
    },
    // newgasto rechaza CUOTA_COMPRA si la compra es de contado o ya esta COMPLETA
    puedePagarCuota() {
      return this.esCredito && String(this.compra?.compraEstadoPago || '').toUpperCase() !== 'COMPLETO'
    },
    // El mockup pide "CC 1234 PEPE GARNCA": tipo de documento, numero y nombre, en ese orden.
    terceroCompleto() {
      if (!this.compra) return '-'
      const partes = [
        this.compra.compraTerceroTipoDoc,
        this.compra.compraTerceroNumeroDoc,
        this.compra.compraTercero
      ].filter(Boolean)
      return partes.length ? partes.join(' ') : '-'
    },
    // Las cuotas pactadas en la cabecera. Es el tope del que salen los dos rangos de abajo.
    cuotasPactadas() {
      return Number(this.compra?.compraNumeroCuotas) || 0
    },

    // Al crear se admite UNA cuota mas de las pactadas (N+1): es la cuota extra que aparece
    // cuando el proveedor refinancia. Editar no llega ahi, ver numerosParaEditar.
    // Sólo se ofrecen los numeros que faltan: asi el 400 "esa cuota ya esta registrada" no puede
    // ocurrir por descuido.
    numerosParaCrear() {
      const usados = new Set(this.cuotas.map((cuota) => Number(cuota.cuoNumCuota)))
      const libres = []
      for (let numero = 1; numero <= this.cuotasPactadas + 1; numero++) {
        if (!usados.has(numero)) libres.push(numero)
      }
      return libres
    },

    // Editar topa en las pactadas, no en N+1: a la cuota extra se llega creandola a proposito, no
    // empujando hacia arriba una que ya existia. La unica excepcion es su propio numero, que se
    // ofrece siempre aunque pase el tope; sin eso una cuota nacida en N+1 abriria el dialogo sin
    // ningun valor elegible y no habria forma de guardarla, solo de borrarla.
    numerosParaEditar() {
      const usadosPorOtras = new Set(
        this.cuotas
          .filter((cuota) => cuota.cuoId !== this.formEdicion.idCuota)
          .map((cuota) => Number(cuota.cuoNumCuota))
      )
      const libres = []
      for (let numero = 1; numero <= this.cuotasPactadas; numero++) {
        if (!usadosPorOtras.has(numero)) libres.push(numero)
      }
      if (this.numCuotaOriginal !== null && !libres.includes(this.numCuotaOriginal)) {
        libres.push(this.numCuotaOriginal)
        libres.sort((a, b) => a - b)
      }
      return libres
    }
  },

  created() {
    this.cargar()
  },

  methods: {
    async cargar() {
      this.cargando = true
      try {
        const { data } = await compraService.getById({
          idEmpresa: this.idEmpresa,
          idCompra: this.idCompra
        })
        this.compra = data.data
        this.lineas = data.data.lineas || []
        this.cuotas = data.data.cuotas || []
        this.gastos = data.data.gastos || []
      } catch (error) {
        // 403 = un VENDEDOR abriendo una compra que registro otro usuario (no es sesion vencida).
        if (error.response?.status === 403) {
          await Swal.fire(
            'Sin acceso',
            'Esta compra la registró otro usuario: solo puede abrir las compras que usted registró.',
            'warning'
          )
          this.$router.back()
          return
        }
        const mensaje = error.response?.data?.msg || 'No se pudo cargar la compra'
        await Swal.fire('Error', mensaje, 'error')
        this.$router.back()
      } finally {
        this.cargando = false
      }
    },

    async anular() {
      // Desde el 2026-11-08, si el inventario ya ingreso (COMPLETO) anular lo DEVUELVE todo o nada,
      // al costo de la compra; si sigue PENDIENTE no hay nada que devolver. La caja nunca se revierte.
      const inventarioIngresado =
        String(this.compra?.compraEstadoInventario || '').trim().toUpperCase() === 'COMPLETO'
      const textoInventario = inventarioIngresado
        ? 'Como el inventario ya ingresó, <b>se devuelven todas las líneas</b> de la bodega donde ' +
          'entraron (bolsa Disponible), al costo de esta compra. Si a alguna no le alcanza la ' +
          'existencia (por ejemplo, ya se vendió parte), <b>no se anula nada</b>.'
        : 'El inventario de esta compra no ha ingresado, así que no se mueven existencias.'
      const { value: motivo } = await Swal.fire({
        title: '¿Anular esta compra?',
        // Decirlo aqui no es cortesia: el usuario tiene que saber que pasa con el inventario y
        // que la caja se corrige aparte.
        html:
          `<p style="text-align:left">${textoInventario}</p>` +
          '<p style="text-align:left"><b>La caja no se revierte</b>: si corresponde, ajústela ' +
          'manualmente.</p>' +
          '<p style="text-align:left">Escriba el motivo (entre 5 y 300 caracteres):</p>',
        input: 'textarea',
        inputAttributes: { maxlength: 300 },
        showCancelButton: true,
        confirmButtonText: 'Anular',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#c62828',
        // Se valida aqui para no gastar un viaje en un 400 evitable: el backend exige lo mismo.
        inputValidator: (valor) => {
          const texto = String(valor || '').trim()
          if (texto.length < 5) return 'El motivo debe tener al menos 5 caracteres'
          if (texto.length > 300) return 'El motivo no puede superar los 300 caracteres'
          return null
        }
      })

      if (!motivo) return

      this.anulando = true
      try {
        const { data } = await compraService.anular({
          idEmpresa: this.idEmpresa,
          idCompra: this.idCompra,
          MotivoAnulacion: String(motivo).trim()
        })
        await Swal.fire('Éxito', data.msg || 'Compra anulada', 'success')
        await this.cargar()
      } catch (error) {
        const mensaje = error.response?.data?.msg || 'No se pudo anular la compra'
        Swal.fire('Error', mensaje, 'error')
      } finally {
        this.anulando = false
      }
    },

    
    etiquetaEstadoCuota(estado) {
      return estado === 'PAGADA' ? 'Pagada' : 'Pendiente'
    },

    // El backend manda '2026-10-15T00:00:00.000Z' y el input type="date" necesita 'YYYY-MM-DD'.
    // Se corta la cadena en vez de pasar por new Date(): convertir a Date local corre la fecha un
    // dia en cualquier zona al oeste de UTC, y la cuota aparecería con la fecha del dia anterior.
    aFechaInput(valor) {
      if (!valor) return null
      return String(valor).slice(0, 10)
    },

    abrirCuotaNueva() {
      this.formNueva = {
        NumCuota: this.numerosParaCrear[0] ?? null,
        ValorCuota: null,
        FechaPago: null,
        Estado: 'PENDIENTE'
      }
      this.dialogNueva = true
    },

    abrirCuotaEdicion(cuota) {
      this.numCuotaOriginal = Number(cuota.cuoNumCuota)
      this.formEdicion = {
        idCuota: cuota.cuoId,
        NumCuota: Number(cuota.cuoNumCuota),
        ValorCuota: Number(cuota.cuoValorCuota),
        FechaPago: this.aFechaInput(cuota.cuoFechaPago),
        Estado: cuota.cuoEstado || 'PENDIENTE'
      }
      this.dialogEdicion = true
    },

    async crearCuota() {
      const numero = Number(this.formNueva.NumCuota)
      // Se revalida aqui aunque el v-select ya acote los valores: cuando no queda ningun numero
      // libre el select se queda vacio y, sin esta guarda, Guardar mandaria NumCuota null.
      if (!Number.isInteger(numero) || numero < 1) {
        Swal.fire('Atención', 'Elija el número de la cuota', 'warning')
        return
      }
      const tope = this.cuotasPactadas + 1
      if (numero > tope) {
        Swal.fire(
          'Atención',
          `El número de cuota no puede pasar de ${tope}: la compra tiene ${this.cuotasPactadas} ` +
            'cuotas pactadas y sólo se admite una más.',
          'warning'
        )
        return
      }
      if (!(Number(this.formNueva.ValorCuota) > 0)) {
        Swal.fire('Atención', 'El valor de la cuota debe ser mayor a cero', 'warning')
        return
      }

      this.guardandoNueva = true
      try {
        const { data } = await compraService.createCuota({
          idEmpresa: this.idEmpresa,
          idCompra: this.idCompra,
          NumCuota: numero,
          ValorCuota: Number(this.formNueva.ValorCuota),
          // Vacia viaja como null, que el endpoint acepta: una cuota puede no tener fecha aun.
          FechaPago: this.formNueva.FechaPago || null,
          Estado: this.formNueva.Estado
        })
        this.dialogNueva = false
        await Swal.fire('Éxito', data.msg || 'Cuota registrada', 'success')
        await this.cargar()
      } catch (error) {
        const mensaje = error.response?.data?.msg || 'No se pudo agregar la cuota'
        Swal.fire('Error', mensaje, 'error')
      } finally {
        this.guardandoNueva = false
      }
    },

    // PUT /compra/updatecompracuota. Esta ruta ya solo actualiza: el alta tiene la suya.
    async editarCuota() {
      const numero = Number(this.formEdicion.NumCuota)
      if (!Number.isInteger(numero) || numero < 1) {
        Swal.fire('Atención', 'Elija el número de la cuota', 'warning')
        return
      }
      // El tope son las pactadas, con la excepcion del numero con el que se abrio el dialogo: una
      // cuota que ya vivia en N+1 puede quedarse ahi, pero ninguna puede SUBIR sobre el tope.
      if (numero > this.cuotasPactadas && numero !== this.numCuotaOriginal) {
        this.dialogCredito = false;

        Swal.fire(
          'Atención',
          `El número de cuota no puede pasar de ${this.cuotasPactadas}, que son las cuotas ` +
            'pactadas en la compra.',
          'warning'
        )
        return
      }
      if (!(Number(this.formEdicion.ValorCuota) > 0)) {
        Swal.fire('Atención', 'El valor de la cuota debe ser mayor a cero', 'warning')
        return
      }

      this.guardandoEdicion = true
      try {
        const { data } = await compraService.updateCuota({
          idEmpresa: this.idEmpresa,
          idCuota: this.formEdicion.idCuota,
          NumCuota: numero,
          ValorCuota: Number(this.formEdicion.ValorCuota),
          FechaPago: this.formEdicion.FechaPago || null,
          Estado: this.formEdicion.Estado
        })
        this.dialogEdicion = false
        await Swal.fire('Éxito', data.msg || 'Cuota actualizada', 'success')
        await this.cargar()
      } catch (error) {
        this.dialogEdicion = false
        const mensaje = error.response?.data?.msg || 'No se pudo actualizar la cuota'
        Swal.fire('Error', mensaje, 'error')
      } finally {
        this.guardandoEdicion = false
      }
    },

    
    aNumeroONulo(valor) {
      if (valor === '' || valor === null || valor === undefined) return null
      return Number(valor)
    },

    abrirCredito() {
      this.formCredito = {
        NumeroCuotas: this.compra.compraNumeroCuotas ?? null,
        ValorCuota:
          this.compra.compraValorCuota === null || this.compra.compraValorCuota === undefined
            ? null
            : Number(this.compra.compraValorCuota)
      }
      this.dialogCredito = true
    },

    // GastosForm lee el origen de la query; al guardar hace router.back() y esta ficha se recarga.
    nuevoGasto(tipoOrigen) {
      this.$router.push({
        name: 'GastosNuevo',
        query: { tipoOrigen, idOrigen: String(this.compra.compraId) }
      })
    },

    abrirEstadoPago() {
      this.dialogEstadoPago = true
    },

    abrirEstadoInventario() {
      this.dialogEstadoInvetario = true
    },



    async guardarCredito() {
   
      const numeroCuotas = this.aNumeroONulo(this.formCredito.NumeroCuotas)
      const valorCuota = this.aNumeroONulo(this.formCredito.ValorCuota)

      if (numeroCuotas !== null && !(Number.isInteger(numeroCuotas) && numeroCuotas > 0)) {
        Swal.fire(
          'Atención',
          'El número de cuotas debe ser un entero mayor a cero, o quedar vacío',
          'warning'
        )
        return
      }
      
      if (valorCuota !== null && !(valorCuota > 0)) {
        Swal.fire(
          'Atención',
          'El valor de la cuota debe ser mayor a cero, o quedar vacío',
          'warning'
        )
        return
      }

      const tope = numeroCuotas ?? 0
      const sobrantes = this.cuotas
        .map((cuota) => Number(cuota.cuoNumCuota))
        .filter((numero) => numero > tope)
        .sort((a, b) => a - b)
      if (sobrantes.length) {
        const unaSola = sobrantes.length === 1
        this.dialogCredito = false
        Swal.fire(
          'Atención',
          `${unaSola ? 'La cuota' : 'Las cuotas'} ${sobrantes.join(', ')} ` +
            `${unaSola ? 'quedaría' : 'quedarían'} fuera de un plan de ` +
            `${numeroCuotas === null ? 'cero cuotas' : numeroCuotas + ' cuotas'}. ` +
            `${unaSola ? 'Bórrela' : 'Bórrelas'} primero desde la tabla de cuotas.`,
          'warning'
        )
        return
      }

      this.guardandoCredito = true
      try {
        const { data } = await compraService.updateCredito({
          idEmpresa: this.idEmpresa,
          idCompra: this.idCompra,
          NumeroCuotas: numeroCuotas,
          ValorCuota: valorCuota === null ? null : Math.round(valorCuota * 100) / 100
        })
       
        this.dialogCredito = false
        await Swal.fire('Éxito', data.msg || 'Crédito de la compra actualizado', 'success')
        await this.cargar()
      } catch (error) {
       
        this.dialogCredito = false;
        const mensaje =  error.response?.data?.msg || 'No se pudo actualizar el crédito de la compra';
        Swal.fire('Error', mensaje, 'error')
      } finally {
        
        this.guardandoCredito = false
      }
    },

    async guardarEstadoPago(){
      this.guardandoEstadoPago = true
      try {
        const { data } = await compraService.updateEstadoPago({
          idEmpresa: this.idEmpresa,
          idCompra: this.idCompra,
          EstadoPago: this.EstadoPago
        })

        this.dialogEstadoPago = false
        await Swal.fire('Éxito', data.msg || 'Crédito de la compra actualizado', 'success')
        await this.cargar()

      } catch (error) {
        this.dialogEstadoPago = false
        const mensaje =  error.response?.data?.msg || 'No se pudo actualizar el crédito de la compra'
        Swal.fire('Error', mensaje, 'error')
      } finally{
        this.guardandoEstadoPago = false
      }
    },

    async guardarEstadoInventario(){
      this.guardandoEstadoInventario = true
      try {
        const { data } = await compraService.updateEstadoInventario({
          idEmpresa: this.idEmpresa,
          idCompra: this.idCompra,
          EstadoInventario: 'COMPLETO'
        })

        this.dialogEstadoInvetario = false
        await Swal.fire('Éxito', data.msg || 'Crédito de la compra actualizado', 'success')
        await this.cargar()

      } catch (error) {
        this.dialogEstadoPago = false
        const mensaje =  error.response?.data?.msg || 'No se pudo actualizar el crédito de la compra'
        Swal.fire('Error', mensaje, 'error')
      } finally{
        this.guardandoEstadoInventario = false
      }
    },

    async borrarCuota(cuota) {
      const { isConfirmed } = await Swal.fire({
        title: `¿Borrar la cuota ${cuota.cuoNumCuota}?`,
        text: 'Se borra de forma definitiva y no hay forma de recuperarla.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Borrar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#c62828'
      })
      if (!isConfirmed) return

      try {
        // Responde 204 SIN cuerpo: no hay data.msg que leer, el mensaje es propio.
        await compraService.deleteCuota({ idEmpresa: this.idEmpresa, idCuota: cuota.cuoId })
        await Swal.fire('Éxito', 'Cuota borrada', 'success')
        await this.cargar()
      } catch (error) {
        const mensaje = error.response?.data?.msg || 'No se pudo borrar la cuota'
        Swal.fire('Error', mensaje, 'error')
      }
    },

    async imprimir() {
      if (this.imprimiendo || !this.compra) return
      this.imprimiendo = true
      try {
        // La empresa del detalle sale de la URL y puede NO ser la seleccionada en la barra
        // superior: el respaldo se busca por ese Id en vez de usar empresaActual.
        const empresaRespaldo = this.authStore.empresas.find((emp) => emp.Id === this.idEmpresa) || null
        await imprimirContratoCompra({
          compra: { ...this.compra, lineas: this.lineas },
          idEmpresa: this.idEmpresa,
          empresaRespaldo
        })
      } catch (error) {
        Swal.fire('Error', error.message || 'No se pudo generar el contrato de la compra', 'error')
      } finally {
        this.imprimiendo = false
      }
    },

    sumarGastosActivos(tipoOrigen) {
      const total = this.gastos
        .filter((g) => g.gasTipoOrigen === tipoOrigen && Number(g.gasEstado) !== 0)
        .reduce((suma, g) => suma + (Number(g.gasMonto) || 0), 0)
      return Math.round(total * 100) / 100
    },

    verGasto(gasto) {
      this.$router.push({
        name: 'GastosDetalle',
        params: { EmpId: gasto.gasEmp || this.idEmpresa, GasId: gasto.gasId }
      })
    },

    textoMetodoPago(metodo) {
      if (metodo === 'TRANSACCION') return 'Transacción'
      if (metodo === 'EFECTIVO') return 'Efectivo'
      return metodo || '-'
    },

    textoAnulacionGasto(gasto) {
      return [
        gasto.gasMotivoAnulacion,
        gasto.gasFechaAnulacion ? this.formatearFechaHora(gasto.gasFechaAnulacion) : '',
        gasto.gasUsuarioAnulador
      ].filter(Boolean).join(' · ')
    },

    formatearFechaHora(valor) {
      if (!valor) return '-'
      return new Date(valor).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' })
    },

    totalLinea(linea) {
      const total = (Number(linea.detCantidad) || 0) * (Number(linea.detCostoUnidad) || 0)
      return Math.round(total * 100) / 100
    },

    formatearMoneda(valor) {
      const numero = Number(valor)
      if (Number.isNaN(numero)) return valor
      return `$ ${numero.toLocaleString('es-CO')}`
    },

    formatearFecha(valor) {
      if (!valor) return '-'
      return new Date(valor).toLocaleDateString('es-CO')
    }
  }
}
</script>

<style scoped>
.clausulas {
  white-space: pre-line;
  word-break: break-word;
}

.anulado .valor {
  text-decoration: line-through;
}

.anulado td {
  color: rgba(var(--v-theme-on-surface), 0.55);
}

/* El encabezado toma el mismo primary del tema definido en src/plugins/vuetify.js */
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

/* Cabecera: rotulo a la izquierda y valor alineado en columna, como el mockup. */
.campo {
  display: grid;
  grid-template-columns: 190px 1fr;
  column-gap: 12px;
  padding: 3px 0;
  align-items: baseline;
}

.campo-rotulo {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}

/* En pantalla angosta el rotulo de 190px no cabe: se apila. */
@media (max-width: 599px) {
  .campo {
    grid-template-columns: 1fr;
    column-gap: 0;
  }
}
.resumen-montos {
  width: min(100%, 420px);
}

.resumen-montos__fila {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 190px;
  align-items: center;
  gap: 16px;
  min-height: 36px;
}

.resumen-montos__valor {
  text-align: right;
  font-weight: 500;
}
</style>
