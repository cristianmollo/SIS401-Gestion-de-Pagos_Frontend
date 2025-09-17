<script setup>
import { computed, ref, watch } from 'vue';
import { useAuthStore } from '@/stores/index';
import http from '@/plugins/axios';
import { formatDate, formatDateTime } from '@/helpers/dateUtils';

// Props
const props = defineProps({
    visible: {
        type: Boolean,
        required: true
    },
    solicitud: {
        type: Object,
        default: () => ({})
    }
});

// Emits
const emit = defineEmits(['update:visible', 'descargar', 'subir', 'editar', 'eliminarArchivo']);

// Store
const authStore = useAuthStore();

// Estado local para las imágenes
const comprobanteImageSrc = ref(null);
const facturaImageSrc = ref(null);
const loadingImages = ref(false);

// Computed
const isAdmin = computed(() => {
    const adminRoles = ['admin', 'administrador'];
    const rolNormalizado = authStore.rol?.toLowerCase() || '';
    return adminRoles.includes(rolNormalizado);
});

const canEdit = computed(() => {
    if (!props.solicitud) return false;
    if (isAdmin.value) return true;
    return props.solicitud.usuario?.id === authStore.userId && props.solicitud.estado === 'pendiente';
});

const canDeleteFiles = computed(() => {
    if (!props.solicitud) return false;
    // Administradores pueden eliminar archivos siempre
    if (isAdmin.value) return true;
    // Clientes solo pueden eliminar archivos si la solicitud está en estado pendiente
    return props.solicitud.usuario?.id === authStore.usuarioid && props.solicitud.estado === 'pendiente';
});

// Funciones de utilidad para archivos
const getFileExtension = (filename) => {
    if (!filename) return '';
    return filename.split('.').pop().toLowerCase();
};

const isImageFile = (filename) => {
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    return imageExtensions.includes(getFileExtension(filename));
};

const isPdfFile = (filename) => {
    return getFileExtension(filename) === 'pdf';
};

// Cargar imágenes como blobs
const loadImageAsBlob = async (id, type) => {
    try {
        const response = await http.get(`/solicitudes/${id}/${type}/view`, {
            responseType: 'blob'
        });
        return URL.createObjectURL(response.data);
    } catch (error) {
        console.error(`Error loading ${type} image:`, error);
        return null;
    }
};

// Cargar imágenes cuando cambie la solicitud
watch(
    () => props.solicitud,
    async (newSolicitud) => {
        if (!newSolicitud?.id) {
            comprobanteImageSrc.value = null;
            facturaImageSrc.value = null;
            return;
        }

        loadingImages.value = true;

        try {
            // Cargar comprobante si existe y es imagen
            if (newSolicitud.comprobantePago && isImageFile(newSolicitud.comprobantePago)) {
                comprobanteImageSrc.value = await loadImageAsBlob(newSolicitud.id, 'comprobante');
            } else {
                comprobanteImageSrc.value = null;
            }

            // Cargar factura si existe y es imagen
            if (newSolicitud.factura && isImageFile(newSolicitud.factura)) {
                facturaImageSrc.value = await loadImageAsBlob(newSolicitud.id, 'factura');
            } else {
                facturaImageSrc.value = null;
            }
        } finally {
            loadingImages.value = false;
        }
    },
    { immediate: true }
);

// Limpiar URLs cuando se cierre el diálogo
watch(
    () => props.visible,
    (visible) => {
        if (!visible) {
            if (comprobanteImageSrc.value) {
                URL.revokeObjectURL(comprobanteImageSrc.value);
                comprobanteImageSrc.value = null;
            }
            if (facturaImageSrc.value) {
                URL.revokeObjectURL(facturaImageSrc.value);
                facturaImageSrc.value = null;
            }
        }
    }
);

// Función para abrir archivos en nueva ventana
const openFileInNewWindow = async (id, type) => {
    try {
        const response = await http.get(`/solicitudes/${id}/${type}/view`, {
            responseType: 'blob'
        });
        const url = URL.createObjectURL(response.data);
        window.open(url, '_blank');
        // Limpiar la URL después de un tiempo
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
        console.error('Error opening file:', error);
    }
};

// Métodos
const formatCurrency = (value, currency = 'BOB', locale = 'es-BO') => {
    if (!value) return 'Bs. 0.00';
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currency
    }).format(value);
};

const getTipoClass = (tipo) => {
    const classes = {
        gatein: 'p-tag-success',
        demora: 'p-tag-warning',
        liberacion: 'p-tag-info',
        giros: 'p-tag-help'
    };
    return classes[tipo] || '';
};

const getEstadoClass = (estado) => {
    const classes = {
        pendiente: 'p-tag-warning',
        subido: 'p-tag-info',
        verificada: 'p-tag-success',
        pagada: 'p-tag-success',
        anulada: 'p-tag-danger'
    };
    return classes[estado] || '';
};

const formatDetalleCalculo = (detalle) => {
    try {
        if (typeof detalle === 'string') {
            return JSON.stringify(JSON.parse(detalle), null, 2);
        }
        return JSON.stringify(detalle, null, 2);
    } catch (e) {
        return detalle;
    }
};

// Función para parsear el detalle de cálculo
const parseDetalleCalculo = (detalle) => {
    try {
        if (typeof detalle === 'string') {
            const parsed = JSON.parse(detalle);
            console.log('Detalle calculado parseado:', parsed);
            return parsed;
        }
        console.log('Detalle calculado (objeto):', detalle);
        return detalle;
    } catch (e) {
        console.error('Error parseando detalle de cálculo:', e);
        return null;
    }
};

// Función para formatear números con decimales
const formatNumber = (num, decimals = 2) => {
    return Number(num).toFixed(decimals);
};
</script>

<template>
    <Dialog :visible="visible" @update:visible="$emit('update:visible', $event)" :modal="true" :style="{ width: '800px', minHeight: '600px' }" header="Detalles de la Solicitud" class="p-fluid">
        <div v-if="solicitud" class="surface-ground -m-3 p-4 border-round">
            <!-- Header con información destacada -->
            <div class="mb-4">
                <div class="surface-card border-round p-4 shadow-1">
                    <div class="flex align-items-center justify-content-between gap-4">
                        <!-- Datos principales a la izquierda -->
                        <div class="flex align-items-center gap-4">
                            <div class="flex align-items-center justify-content-center bg-primary-50 border-circle w-5rem h-5rem">
                                <i class="pi pi-file-text text-primary text-3xl"></i>
                            </div>
                            <div>
                                <h2 class="text-900 font-bold m-0 mb-3">Solicitud #{{ solicitud.id }}</h2>
                                <div class="flex align-items-center gap-3">
                                    <Tag :value="solicitud.tipo" :class="getTipoClass(solicitud.tipo)" class="font-medium text-base px-3 py-2" />
                                    <Tag :value="solicitud.estado" :class="getEstadoClass(solicitud.estado)" class="font-medium text-base px-3 py-2" />
                                </div>
                            </div>
                        </div>
                        <!-- Total a la derecha -->
                        <div class="text-right">
                            <p class="text-600 text-base m-0 mb-2">Total a Pagar</p>
                            <p class="text-900 font-bold text-4xl m-0 text-primary">
                                {{ formatCurrency(solicitud.totalFinalBs, 'BOB') }}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Contenido principal -->
            <div class="col-12">
                <!-- Información principal -->
                <div class="mb-4">
                    <Panel header="Información Principal" class="h-full">
                        <template #icons>
                            <i class="pi pi-info-circle text-primary"></i>
                        </template>

                        <div class="flex justify-content-between align-items-center flex-wrap gap-4">
                            <div class="flex align-items-center gap-3">
                                <i class="pi pi-hashtag text-primary text-xl"></i>
                                <div>
                                    <label class="text-600 text-sm">BL (Bill of Lading)</label>
                                    <p class="text-900 font-semibold text-lg m-0">{{ solicitud.bl }}</p>
                                </div>
                            </div>

                            <div class="flex align-items-center gap-3">
                                <i class="pi pi-box text-primary text-xl"></i>
                                <div>
                                    <label class="text-600 text-sm">Contenedor</label>
                                    <p class="text-900 font-semibold text-lg m-0">{{ solicitud.contenedor }}</p>
                                </div>
                            </div>

                            <div class="flex align-items-center gap-3">
                                <i class="pi pi-box text-primary text-xl"></i>
                                <div>
                                    <label class="text-600 text-sm">Naviera</label>
                                    <p class="text-900 font-semibold text-lg m-0">{{ solicitud.naviera?.nombre || 'N/A' }}</p>
                                </div>
                            </div>

                            <div class="flex align-items-center gap-3">
                                <i class="pi pi-user text-primary text-xl"></i>
                                <div>
                                    <label class="text-600 text-sm">Usuario Solicitante</label>
                                    <p class="text-900 font-semibold text-lg m-0">{{ solicitud.usuario?.usuario || 'N/A' }}</p>
                                </div>
                            </div>
                        </div>
                    </Panel>
                </div>

                <!-- Información financiera -->
                <div class="mb-4">
                    <Panel header="Desglose Financiero" class="h-full">
                        <template #icons>
                            <i class="pi pi-dollar text-primary"></i>
                        </template>

                        <div class="flex justify-content-between align-items-center flex-wrap gap-4">
                            <div class="surface-100 border-round p-3 flex-1 min-w-200">
                                <div class="flex justify-content-between align-items-center">
                                    <span class="text-600">Monto Base:</span>
                                    <span class="text-900 text-lg">{{ formatCurrency(solicitud.montoBase, 'USD') }}</span>
                                </div>
                            </div>

                            <div class="surface-100 border-round p-3 flex-1 min-w-200">
                                <div class="flex justify-content-between align-items-center">
                                    <span class="text-600">Comisión ({{ solicitud.comisionPorcentaje || 0 }}%)</span>
                                    <span class="text-900 text-lg">{{ formatCurrency(solicitud.comisionMonto, 'USD') }}</span>
                                </div>
                            </div>

                            <div class="surface-100 border-round p-3 flex-1 min-w-200">
                                <div class="flex justify-content-between align-items-center">
                                    <span class="text-600">Tipo de Cambio</span>
                                    <span class="text-900 text-lg"
                                        >{{ solicitud.tipoCambioUsado ? (solicitud.tipo === 'gatein' ? formatNumber(solicitud.tipoCambioUsado, 4) : formatNumber(solicitud.tipoCambioUsado, 2)) : 'N/A' }}
                                        {{ solicitud.tipo === 'gatein' ? 'CLP/Bs' : 'Bs/USD' }}</span
                                    >
                                </div>
                            </div>
                        </div>
                    </Panel>
                </div>
            </div>

            <!-- Información de Registro -->
            <div class="col-12">
                <Panel header="Información de Registro" class="mb-4">
                    <template #icons>
                        <i class="pi pi-clock text-primary"></i>
                    </template>

                    <div class="flex justify-content-center align-items-center gap-24">
                        <div class="flex align-items-center gap-3">
                            <div class="flex align-items-center justify-content-center bg-green-50 border-circle w-3rem h-3rem">
                                <i class="pi pi-calendar-plus text-green-600"></i>
                            </div>
                            <div>
                                <label class="text-600 text-sm">Fecha de Creación</label>
                                <p class="text-900 font-semibold m-0">{{ formatDate(solicitud.fechaCreacion) }}</p>
                                <small class="text-500">{{ formatDateTime(solicitud.fechaCreacion) }}</small>
                            </div>
                        </div>

                        <div class="flex align-items-center gap-3">
                            <div class="flex align-items-center justify-content-center bg-blue-50 border-circle w-3rem h-3rem">
                                <i class="pi pi-pencil text-blue-600"></i>
                            </div>
                            <div>
                                <label class="text-600 text-sm">Última Modificación</label>
                                <p class="text-900 font-semibold m-0">{{ formatDate(solicitud.fechaModificacion) }}</p>
                                <small class="text-500">{{ formatDateTime(solicitud.fechaModificacion) }}</small>
                            </div>
                        </div>
                    </div>
                </Panel>
            </div>

            <!-- Sección de archivos -->
            <div class="col-12">
                <Panel header="Documentos Adjuntos" class="mb-4">
                    <template #icons>
                        <i class="pi pi-paperclip text-primary"></i>
                    </template>

                    <div class="grid">
                        <!-- Comprobante de Pago -->
                        <div class="col-12 md:col-6">
                            <div class="surface-card border-round p-4 h-full shadow-1">
                                <div class="flex align-items-center gap-3 mb-3">
                                    <div class="flex align-items-center justify-content-center bg-primary-50 border-circle w-3rem h-3rem">
                                        <i class="pi pi-credit-card text-primary"></i>
                                    </div>
                                    <div>
                                        <h6 class="m-0 text-900 font-semibold">Comprobante de Pago</h6>
                                        <small class="text-600">Subido por el cliente</small>
                                    </div>
                                </div>

                                <div v-if="solicitud.comprobantePago">
                                    <!-- Vista previa de imagen -->
                                    <div v-if="isImageFile(solicitud.comprobantePago)" class="mb-4">
                                        <div v-if="loadingImages" class="text-center p-4">
                                            <ProgressSpinner style="width: 50px; height: 50px" />
                                            <p class="text-600 mt-2">Cargando vista previa...</p>
                                        </div>
                                        <div v-else-if="comprobanteImageSrc" class="border-round overflow-hidden">
                                            <Image :src="comprobanteImageSrc" :alt="`Comprobante ${solicitud.id}`" width="100%" preview class="border-round" />
                                        </div>
                                    </div>

                                    <!-- Vista previa de PDF -->
                                    <div v-else-if="isPdfFile(solicitud.comprobantePago)" class="text-center p-4 mb-4">
                                        <div class="flex align-items-center justify-content-center bg-red-50 border-circle w-4rem h-4rem mx-auto mb-3">
                                            <i class="pi pi-file-pdf text-red-500 text-2xl"></i>
                                        </div>
                                        <p class="text-600 m-0">Documento PDF</p>
                                        <small class="text-500">{{ solicitud.comprobantePago }}</small>
                                    </div>

                                    <!-- Archivo no visualizable -->
                                    <div v-else class="text-center p-4 mb-4">
                                        <div class="flex align-items-center justify-content-center bg-gray-50 border-circle w-4rem h-4rem mx-auto mb-3">
                                            <i class="pi pi-file text-gray-500 text-2xl"></i>
                                        </div>
                                        <p class="text-600 m-0">Archivo {{ getFileExtension(solicitud.comprobantePago).toUpperCase() }}</p>
                                        <small class="text-500">{{ solicitud.comprobantePago }}</small>
                                    </div>

                                    <div class="flex gap-2">
                                        <Button
                                            v-if="isPdfFile(solicitud.comprobantePago) || !isImageFile(solicitud.comprobantePago)"
                                            label="Ver"
                                            icon="pi pi-eye"
                                            size="small"
                                            class="p-button-outlined flex-1"
                                            @click="openFileInNewWindow(solicitud.id, 'comprobante')"
                                        />
                                        <Button label="Descargar" icon="pi pi-download" size="small" class="flex-1" @click="$emit('descargar', solicitud.id, 'comprobante')" />
                                        <Button v-if="canDeleteFiles" icon="pi pi-trash" size="small" severity="danger" class="p-button-outlined" v-tooltip.top="'Eliminar archivo'" @click="emit('eliminarArchivo', solicitud.id, 'comprobantePago')" />
                                    </div>
                                </div>

                                <div v-else class="text-center p-4">
                                    <div class="flex align-items-center justify-content-center bg-gray-50 border-circle w-4rem h-4rem mx-auto mb-3">
                                        <i class="pi pi-upload text-gray-400 text-2xl"></i>
                                    </div>
                                    <p class="text-600 mb-3">No hay comprobante de pago</p>
                                    <Button label="Subir Comprobante" icon="pi pi-upload" size="small" class="p-button-outlined w-full" @click="$emit('subir', solicitud, 'comprobante')" />
                                </div>
                            </div>
                        </div>

                        <!-- Factura -->
                        <div class="col-12 md:col-6">
                            <div class="surface-card border-round p-4 h-full shadow-1">
                                <div class="flex align-items-center gap-3 mb-3">
                                    <div class="flex align-items-center justify-content-center bg-orange-50 border-circle w-3rem h-3rem">
                                        <i class="pi pi-receipt text-orange-500"></i>
                                    </div>
                                    <div>
                                        <h6 class="m-0 text-900 font-semibold">Factura</h6>
                                        <small class="text-600">Subido por administrador</small>
                                    </div>
                                </div>

                                <div v-if="solicitud.factura">
                                    <!-- Vista previa de imagen -->
                                    <div v-if="isImageFile(solicitud.factura)" class="mb-4">
                                        <div v-if="loadingImages" class="text-center p-4">
                                            <ProgressSpinner style="width: 50px; height: 50px" />
                                            <p class="text-600 mt-2">Cargando vista previa...</p>
                                        </div>
                                        <div v-else-if="facturaImageSrc" class="border-round overflow-hidden">
                                            <Image :src="facturaImageSrc" :alt="`Factura ${solicitud.id}`" width="100%" preview class="border-round" />
                                        </div>
                                    </div>

                                    <!-- Vista previa de PDF -->
                                    <div v-else-if="isPdfFile(solicitud.factura)" class="text-center p-4 mb-4">
                                        <div class="flex align-items-center justify-content-center bg-red-50 border-circle w-4rem h-4rem mx-auto mb-3">
                                            <i class="pi pi-file-pdf text-red-500 text-2xl"></i>
                                        </div>
                                        <p class="text-600 m-0">Documento PDF</p>
                                        <small class="text-500">{{ solicitud.factura }}</small>
                                    </div>

                                    <!-- Archivo no visualizable -->
                                    <div v-else class="text-center p-4 mb-4">
                                        <div class="flex align-items-center justify-content-center bg-gray-50 border-circle w-4rem h-4rem mx-auto mb-3">
                                            <i class="pi pi-file text-gray-500 text-2xl"></i>
                                        </div>
                                        <p class="text-600 m-0">Archivo {{ getFileExtension(solicitud.factura).toUpperCase() }}</p>
                                        <small class="text-500">{{ solicitud.factura }}</small>
                                    </div>

                                    <div class="flex gap-2">
                                        <Button v-if="isPdfFile(solicitud.factura) || !isImageFile(solicitud.factura)" label="Ver" icon="pi pi-eye" size="small" class="p-button-outlined flex-1" @click="openFileInNewWindow(solicitud.id, 'factura')" />
                                        <Button label="Descargar" icon="pi pi-download" size="small" class="p-button-outlined flex-1" @click="$emit('descargar', solicitud.id, 'factura')" />
                                        <Button v-if="canDeleteFiles" icon="pi pi-trash" size="small" severity="danger" class="p-button-outlined" v-tooltip.top="'Eliminar archivo'" @click="$emit('eliminarArchivo', solicitud.id, 'factura')" />
                                    </div>
                                </div>

                                <div v-else class="text-center p-4">
                                    <div class="flex align-items-center justify-content-center bg-gray-50 border-circle w-4rem h-4rem mx-auto mb-3">
                                        <i class="pi pi-upload text-gray-400 text-2xl"></i>
                                    </div>
                                    <p class="text-600 mb-3">No hay factura</p>
                                    <Button v-if="isAdmin" label="Subir Factura" icon="pi pi-upload" size="small" class="p-button-outlined w-full" @click="$emit('subir', solicitud, 'factura')" />
                                    <div v-else class="text-center">
                                        <i class="pi pi-lock text-gray-400 text-xl mb-2"></i>
                                        <p class="text-500 text-sm m-0">Solo administradores pueden subir facturas</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </Panel>
            </div>

            <!-- Detalle de cálculo -->
            <div class="col-12">
                <Panel header="Cálculo de Tarifa" class="mb-4">
                    <template #icons>
                        <i class="pi pi-calculator text-primary"></i>
                    </template>

                    <!-- Mostrar fórmula visual -->
                    <div v-if="solicitud.detalleCalculo && parseDetalleCalculo(solicitud.detalleCalculo)" class="surface-0 border-round p-4 border-1 border-200">
                        <h4 class="text-center mb-4 text-900">Cálculo {{ parseDetalleCalculo(solicitud.detalleCalculo).tipo }}</h4>

                        <!-- Fórmula para GATEIN -->
                        <div v-if="parseDetalleCalculo(solicitud.detalleCalculo).tipo === 'GATEIN'" class="formula-container">
                            <div class="calculation-step">
                                <span class="calculation-text"
                                    >{{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).tarifaBase) }} + {{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).incremento) }} =
                                    {{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).montoBaseCLP) }}</span
                                >
                                <small class="calculation-description">Tarifa Base + Incremento = Monto Base CLP</small>
                            </div>

                            <div class="calculation-step">
                                <span class="calculation-text"
                                    >{{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).montoBaseCLP) }} / {{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).tipoCambioCLP, 4) }} =
                                    {{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).valorBs) }}</span
                                >
                                <small class="calculation-description">Monto Base CLP / Tipo de Cambio = Valor en Bs</small>
                            </div>

                            <div class="calculation-step">
                                <span class="calculation-text"
                                    >{{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).valorBs) }} × {{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).comisionPorcentaje / 100, 3) }} =
                                    {{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).comisionMonto) }}</span
                                >
                                <small class="calculation-description">Valor Bs × Comisión ({{ parseDetalleCalculo(solicitud.detalleCalculo).comisionPorcentaje }}%) = Comisión</small>
                            </div>

                            <div class="calculation-final">
                                <span class="calculation-text final"
                                    >{{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).valorBs) }} + {{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).comisionMonto) }} =
                                    {{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).totalFinal) }}</span
                                >
                                <small class="calculation-description">Valor Bs + Comisión = <strong>Total Final</strong></small>
                            </div>
                        </div>

                        <!-- Fórmula para DEMORA/LIBERACION -->
                        <div v-else-if="parseDetalleCalculo(solicitud.detalleCalculo).tipo.toLowerCase() === 'demora' || parseDetalleCalculo(solicitud.detalleCalculo).tipo.toLowerCase() === 'liberacion'" class="formula-container">
                            <div class="calculation-step">
                                <span class="calculation-text"
                                    >${{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).montoUSD) }} × {{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).comisionPorcentaje / 100) }} = ${{
                                        formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).comisionUSD)
                                    }}</span
                                >
                                <small class="calculation-description">Monto USD × Comisión ({{ parseDetalleCalculo(solicitud.detalleCalculo).comisionPorcentaje }}%) = Comisión USD</small>
                            </div>

                            <div class="calculation-step">
                                <span class="calculation-text"
                                    >${{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).comisionUSD) }} + ${{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).montoUSD) }} = ${{
                                        formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).totalUSD)
                                    }}</span
                                >
                                <small class="calculation-description">Comisión USD + Monto USD = Total USD</small>
                            </div>

                            <div class="calculation-step">
                                <span class="calculation-text"
                                    >${{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).totalUSD) }} × {{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).tipoCambioUSD) }} =
                                    {{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).montoBaseBs) }}</span
                                >
                                <small class="calculation-description">Total USD × Tipo de Cambio = Monto Base Bs</small>
                            </div>

                            <div class="calculation-final">
                                <span class="calculation-text final"
                                    >{{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).montoBaseBs) }} + {{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).incremento) }} =
                                    {{ formatNumber(parseDetalleCalculo(solicitud.detalleCalculo).totalFinal) }}</span
                                >
                                <small class="calculation-description">Monto Base Bs + Incremento Bs. {{ parseDetalleCalculo(solicitud.detalleCalculo).incremento }} = <strong>Total Final</strong></small>
                            </div>
                        </div>

                        <!-- Debug: Para tipos no reconocidos -->
                        <div v-else class="surface-50 border-round p-4 border-1 border-orange-200">
                            <h5 class="text-center mb-3 text-orange-700">Tipo de cálculo: {{ parseDetalleCalculo(solicitud.detalleCalculo).tipo }}</h5>
                            <div class="text-center">
                                <small class="text-orange-600">
                                    <i class="pi pi-info-circle mr-1"></i>
                                    Fórmula específica no implementada para este tipo
                                </small>
                            </div>
                            <pre class="mt-3 text-sm">{{ JSON.stringify(parseDetalleCalculo(solicitud.detalleCalculo), null, 2) }}</pre>
                        </div>
                    </div>

                    <!-- Información técnica del cálculo (colapsable) -->
                    <div class="mt-4" v-if="solicitud.detalleCalculo">
                        <Accordion :activeIndex="null">
                            <AccordionTab header="Ver información técnica detallada">
                                <div class="surface-100 border-round p-4">
                                    <div class="flex align-items-center gap-2 mb-3">
                                        <i class="pi pi-code text-600"></i>
                                        <span class="text-600 font-medium">Información técnica del cálculo</span>
                                    </div>
                                    <ScrollPanel style="width: 100%; height: 200px" class="border-round">
                                        <pre class="text-sm text-700 m-0 p-2">{{ formatDetalleCalculo(solicitud.detalleCalculo) }}</pre>
                                    </ScrollPanel>
                                </div>
                            </AccordionTab>
                        </Accordion>
                    </div>

                    <!-- Cálculo simplificado cuando no hay detalleCalculo -->
                    <div v-else class="surface-0 border-round p-4 border-1 border-200">
                        <h4 class="text-center mb-4 text-900">Cálculo {{ solicitud.tipo }}</h4>

                        <div class="formula-container">
                            <div class="calculation-step">
                                <span class="calculation-text">Monto Base: {{ formatCurrency(solicitud.montoBase) }}</span>
                                <small class="calculation-description">Monto base calculado según tipo de solicitud</small>
                            </div>

                            <div class="calculation-step" v-if="solicitud.comisionPorcentaje && solicitud.comisionMonto">
                                <span class="calculation-text">Comisión: {{ solicitud.comisionPorcentaje }}% = {{ formatCurrency(solicitud.comisionMonto) }}</span>
                                <small class="calculation-description">Comisión aplicada</small>
                            </div>

                            <div class="calculation-final">
                                <span class="calculation-text final">Total Final: {{ formatCurrency(solicitud.totalFinalBs) }}</span>
                                <small class="calculation-description"><strong>Monto total a pagar</strong></small>
                            </div>
                        </div>

                        <div class="mt-3 text-center">
                            <small class="text-500">
                                <i class="pi pi-exclamation-triangle mr-1"></i>
                                Cálculo simplificado - Para ver el detalle completo contacte al administrador
                            </small>
                        </div>
                    </div>
                </Panel>
            </div>
        </div>

        <template #footer>
            <div class="flex justify-content-end align-items-center w-full gap-3" style="justify-content: flex-end !important">
                <Button label="Cerrar" icon="pi pi-times" size="large" class="p-button-outlined px-4 py-3" @click="$emit('update:visible', false)" />
                <Button v-if="canEdit" label="Editar Solicitud" icon="pi pi-pencil" size="large" class="p-button-warning px-4 py-3" @click="$emit('editar', solicitud)" />
            </div>
        </template>
    </Dialog>
</template>

<style scoped>
.formula-container {
    background: linear-gradient(135deg, #f8f9ff 0%, #f0f2ff 100%);
    border-radius: 12px;
    padding: 1.5rem;
    border: 2px solid #e3f2fd;
}

.calculation-step {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 1.5rem;
    padding: 1rem;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    border-left: 4px solid #2196f3;
}

.calculation-final {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-top: 1rem;
    padding: 1.25rem;
    background: linear-gradient(135deg, #4caf50 0%, #66bb6a 100%);
    color: white;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(76, 175, 80, 0.3);
}

.calculation-text {
    font-size: 1.1em;
    font-weight: 600;
    font-family: 'Courier New', monospace;
    color: #1976d2;
    margin-bottom: 0.5rem;
    text-align: center;
    line-height: 1.4;
}

.calculation-text.final {
    color: white;
    font-size: 1.2em;
    font-weight: 700;
}

.calculation-description {
    font-size: 0.85em;
    color: #666;
    text-align: center;
    font-style: italic;
}

.calculation-final .calculation-description {
    color: rgba(255, 255, 255, 0.9);
}

/* Responsive */
@media (max-width: 768px) {
    .formula-container {
        padding: 1rem;
    }

    .calculation-step {
        padding: 0.75rem;
        margin-bottom: 1rem;
    }

    .calculation-text {
        font-size: 1em;
    }

    .calculation-text.final {
        font-size: 1.1em;
    }
}
</style>
