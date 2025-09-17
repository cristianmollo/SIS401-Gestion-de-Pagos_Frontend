import { ref, computed } from 'vue';
// import DashboardService from '@/service/DashboardService';

export function useDashboard() {
    const loading = ref(false);
    const error = ref(null);

    // Estados reactivos para los datos
    const mainStats = ref([
        {
            title: 'Solicitudes Hoy',
            value: '47',
            change: '+12.5%',
            icon: 'pi pi-file-o',
            gradient: 'from-blue-500 to-blue-600'
        },
        {
            title: 'Recaudación Hoy',
            value: 'Bs. 28,450',
            change: '+8.2%',
            icon: 'pi pi-dollar',
            gradient: 'from-green-500 to-green-600'
        },
        {
            title: 'Contenedores',
            value: '163',
            change: '+15.7%',
            icon: 'pi pi-box',
            gradient: 'from-purple-500 to-purple-600'
        },
        {
            title: 'Pagos Pendientes',
            value: '12',
            change: '-4.3%',
            icon: 'pi pi-clock',
            gradient: 'from-orange-500 to-orange-600'
        }
    ]);

    const additionalMetrics = ref([
        { title: 'Tasa Aprobación', value: '94.8%', icon: 'pi pi-check-circle' },
        { title: 'Navieras Activas', value: '8', icon: 'pi pi-building' },
        { title: 'Tiempo Promedio', value: '2.3h', icon: 'pi pi-clock' },
        { title: 'Satisfacción', value: '4.7/5', icon: 'pi pi-star-fill' }
    ]);

    const paymentsData = ref([
        { mes: 'Ene', recaudacion: 125000, solicitudes: 245, contenedores: 180 },
        { mes: 'Feb', recaudacion: 148000, solicitudes: 298, contenedores: 220 },
        { mes: 'Mar', recaudacion: 142000, solicitudes: 315, contenedores: 285 },
        { mes: 'Abr', recaudacion: 167000, solicitudes: 387, contenedores: 340 },
        { mes: 'May', recaudacion: 195000, solicitudes: 432, contenedores: 398 },
        { mes: 'Jun', recaudacion: 178000, solicitudes: 456, contenedores: 412 }
    ]);

    const requestStatuses = ref([
        { estado: 'Pendientes', cantidad: 23, color: 'blue-600', bgColor: 'blue-50' },
        { estado: 'Verificadas', cantidad: 189, color: 'green-600', bgColor: 'green-50' },
        { estado: 'Pagadas', cantidad: 167, color: 'emerald-600', bgColor: 'emerald-50' },
        { estado: 'Anuladas', cantidad: 8, color: 'red-600', bgColor: 'red-50' }
    ]);

    const topNavieras = ref([
        { nombre: 'MAERSK LINE', solicitudes: 56, recaudacion: 78400, color: 'blue-600' },
        { nombre: 'HAMBURG SÜD', solicitudes: 42, recaudacion: 65200, color: 'green-600' },
        { nombre: 'MSC', solicitudes: 38, recaudacion: 52800, color: 'purple-600' },
        { nombre: 'HAPAG-LLOYD', solicitudes: 31, recaudacion: 41600, color: 'orange-600' }
    ]);

    // Configuraciones de gráficos computadas
    const paymentsLineData = computed(() => ({
        labels: paymentsData.value.map((item) => item.mes),
        datasets: [
            {
                label: 'Recaudación (Bs.)',
                data: paymentsData.value.map((item) => item.recaudacion),
                borderColor: '#3B82F6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#3B82F6',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 6,
                pointHoverRadius: 8
            }
        ]
    }));

    const requestTypeDistributionData = computed(() => ({
        labels: ['Gate In', 'Demoras', 'Liberación', 'Giros'],
        datasets: [
            {
                data: [186, 94, 76, 42],
                backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'],
                borderWidth: 0,
                hoverOffset: 10
            }
        ]
    }));

    const comparativeData = computed(() => ({
        labels: paymentsData.value.map((item) => item.mes),
        datasets: [
            {
                label: 'Solicitudes',
                data: paymentsData.value.map((item) => item.solicitudes),
                backgroundColor: '#3B82F6',
                borderRadius: 6,
                borderSkipped: false
            },
            {
                label: 'Contenedores',
                data: paymentsData.value.map((item) => item.contenedores),
                backgroundColor: '#10B981',
                borderRadius: 6,
                borderSkipped: false
            }
        ]
    }));

    // Función para cargar datos del servidor
    const loadDashboardData = async () => {
        loading.value = true;
        error.value = null;

        try {
            // TODO: Descomentar cuando la API esté disponible
            // const data = await DashboardService.getDashboardData();
            //
            // mainStats.value = formatMainStats(data.mainStats);
            // additionalMetrics.value = formatAdditionalMetrics(data.additionalMetrics);
            // paymentsData.value = data.paymentsTrend;
            // requestStatuses.value = formatRequestStatuses(data.requestStatusStats);
            // topNavieras.value = data.topNavieras;

            console.log('Dashboard data loaded (using mock data for now)');
        } catch (err) {
            error.value = 'Error al cargar datos del dashboard';
            console.error('Dashboard loading error:', err);
        } finally {
            loading.value = false;
        }
    };

    // Función para refrescar datos
    const refreshData = () => {
        loadDashboardData();
    };

    // Formatters para los datos (para cuando se conecte con la API real)
    // eslint-disable-next-line no-unused-vars
    const formatMainStats = (data) => {
        return [
            {
                title: 'Solicitudes Hoy',
                value: data.solicitudesHoy.toString(),
                change: `${data.changePercentages.solicitudes > 0 ? '+' : ''}${data.changePercentages.solicitudes}%`,
                icon: 'pi pi-file-o',
                gradient: 'from-blue-500 to-blue-600'
            },
            {
                title: 'Recaudación Hoy',
                value: `Bs. ${data.recaudacionHoy.toLocaleString()}`,
                change: `${data.changePercentages.recaudacion > 0 ? '+' : ''}${data.changePercentages.recaudacion}%`,
                icon: 'pi pi-dollar',
                gradient: 'from-green-500 to-green-600'
            },
            {
                title: 'Contenedores',
                value: data.contenedoresHoy.toString(),
                change: `${data.changePercentages.contenedores > 0 ? '+' : ''}${data.changePercentages.contenedores}%`,
                icon: 'pi pi-box',
                gradient: 'from-purple-500 to-purple-600'
            },
            {
                title: 'Pagos Pendientes',
                value: data.pagosPendientes.toString(),
                change: `${data.changePercentages.pagos > 0 ? '+' : ''}${data.changePercentages.pagos}%`,
                icon: 'pi pi-clock',
                gradient: 'from-orange-500 to-orange-600'
            }
        ];
    };

    // Opciones de gráficos
    const salesLineOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                titleColor: '#374151',
                bodyColor: '#374151',
                borderColor: '#E5E7EB',
                borderWidth: 1,
                cornerRadius: 12,
                displayColors: false
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: '#F3F4F6'
                },
                ticks: {
                    color: '#6B7280',
                    callback: function (value) {
                        return 'Bs. ' + value.toLocaleString();
                    }
                }
            },
            x: {
                grid: {
                    display: false
                },
                ticks: {
                    color: '#6B7280'
                }
            }
        }
    };

    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    padding: 20,
                    usePointStyle: true,
                    color: '#374151'
                }
            },
            tooltip: {
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                titleColor: '#374151',
                bodyColor: '#374151',
                borderColor: '#E5E7EB',
                borderWidth: 1,
                cornerRadius: 12
            }
        },
        cutout: '60%'
    };

    const comparativeOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    padding: 20,
                    usePointStyle: true,
                    color: '#374151'
                }
            },
            tooltip: {
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                titleColor: '#374151',
                bodyColor: '#374151',
                borderColor: '#E5E7EB',
                borderWidth: 1,
                cornerRadius: 12
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: '#F3F4F6'
                },
                ticks: {
                    color: '#6B7280'
                }
            },
            x: {
                grid: {
                    display: false
                },
                ticks: {
                    color: '#6B7280'
                }
            }
        }
    };

    return {
        // Estados
        loading,
        error,
        mainStats,
        additionalMetrics,
        paymentsData,
        requestStatuses,
        topNavieras,

        // Datos computados
        paymentsLineData,
        requestTypeDistributionData,
        comparativeData,

        // Opciones de gráficos
        salesLineOptions,
        doughnutOptions,
        comparativeOptions,

        // Métodos
        loadDashboardData,
        refreshData
    };
}
