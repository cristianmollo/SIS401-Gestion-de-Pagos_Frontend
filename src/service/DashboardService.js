import { api } from '@/plugins/axios';

export class DashboardService {
    static async getMainStats() {
        try {
            const response = await api.get('/dashboard/main-stats');
            return response.data;
        } catch (error) {
            console.error('Error fetching main stats:', error);
            // Datos ficticios para desarrollo
            return {
                solicitudesHoy: 47,
                recaudacionHoy: 28450,
                contenedoresHoy: 163,
                pagosPendientes: 12,
                changePercentages: {
                    solicitudes: 12.5,
                    recaudacion: 8.2,
                    contenedores: 15.7,
                    pagos: -4.3
                }
            };
        }
    }

    static async getAdditionalMetrics() {
        try {
            const response = await api.get('/dashboard/additional-metrics');
            return response.data;
        } catch (error) {
            console.error('Error fetching additional metrics:', error);
            // Datos ficticios para desarrollo
            return {
                tasaAprobacion: 94.8,
                navierasActivas: 8,
                tiempoPromedio: 2.3,
                satisfaccion: 4.7
            };
        }
    }

    static async getPaymentsTrend(months = 6) {
        try {
            const response = await api.get(`/dashboard/payments-trend?months=${months}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching payments trend:', error);
            // Datos ficticios para desarrollo
            return [
                { mes: 'Ene', recaudacion: 125000, solicitudes: 245, contenedores: 180 },
                { mes: 'Feb', recaudacion: 148000, solicitudes: 298, contenedores: 220 },
                { mes: 'Mar', recaudacion: 142000, solicitudes: 315, contenedores: 285 },
                { mes: 'Abr', recaudacion: 167000, solicitudes: 387, contenedores: 340 },
                { mes: 'May', recaudacion: 195000, solicitudes: 432, contenedores: 398 },
                { mes: 'Jun', recaudacion: 178000, solicitudes: 456, contenedores: 412 }
            ];
        }
    }

    static async getRequestTypeDistribution() {
        try {
            const response = await api.get('/dashboard/request-type-distribution');
            return response.data;
        } catch (error) {
            console.error('Error fetching request type distribution:', error);
            // Datos ficticios para desarrollo
            return {
                gatein: 186,
                demoras: 94,
                liberacion: 76,
                giros: 42
            };
        }
    }

    static async getRequestStatusStats() {
        try {
            const response = await api.get('/dashboard/request-status-stats');
            return response.data;
        } catch (error) {
            console.error('Error fetching request status stats:', error);
            // Datos ficticios para desarrollo
            return [
                { estado: 'pendiente', cantidad: 23 },
                { estado: 'verificada', cantidad: 189 },
                { estado: 'pagada', cantidad: 167 },
                { estado: 'anulada', cantidad: 8 }
            ];
        }
    }

    static async getTopNavieras(limit = 4) {
        try {
            const response = await api.get(`/dashboard/top-navieras?limit=${limit}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching top navieras:', error);
            // Datos ficticios para desarrollo
            return [
                { nombre: 'MAERSK LINE', solicitudes: 56, recaudacion: 78400 },
                { nombre: 'HAMBURG SÜD', solicitudes: 42, recaudacion: 65200 },
                { nombre: 'MSC', solicitudes: 38, recaudacion: 52800 },
                { nombre: 'HAPAG-LLOYD', solicitudes: 31, recaudacion: 41600 }
            ];
        }
    }

    static async getDashboardData() {
        try {
            const [mainStats, additionalMetrics, paymentsTrend, requestTypeDistribution, requestStatusStats, topNavieras] = await Promise.all([
                this.getMainStats(),
                this.getAdditionalMetrics(),
                this.getPaymentsTrend(),
                this.getRequestTypeDistribution(),
                this.getRequestStatusStats(),
                this.getTopNavieras()
            ]);

            return {
                mainStats,
                additionalMetrics,
                paymentsTrend,
                requestTypeDistribution,
                requestStatusStats,
                topNavieras
            };
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            throw error;
        }
    }
}

export default DashboardService;
