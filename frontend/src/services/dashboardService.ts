import api from '@/lib/axios';
import { DashboardStats, ApiResponse, Reservation } from '@/types';

/**
 * Mapping helper for Reservation (extracted if needed, but keeping here for simplicity)
 */
const mapReservation = (res: any): Reservation => ({
    id: res.id,
    carId: res.car_id,
    car: res.car, // Should be formatted by backend
    customerName: res.customer_name,
    customerEmail: res.customer_email,
    customerPhone: res.customer_phone,
    customerIdNumber: res.customer_id_number,
    pickupDate: res.pickup_date,
    returnDate: res.return_date,
    actualReturnDate: res.actual_return_date,
    pickupLocation: res.pickup_location,
    returnLocation: res.return_location,
    totalPrice: res.total_price,
    status: res.status,
    notes: res.notes,
    createdAt: res.created_at,
    updatedAt: res.updated_at,
});

export const dashboardService = {
    /**
     * Get dashboard statistics
     */
    async getStats(): Promise<DashboardStats> {
        const response = await api.get<ApiResponse<any>>('/dashboard/stats');
        const data = response.data.data;

        return {
            totalCars: data.total_cars,
            activeReservations: data.active_reservations,
            monthlyRevenue: data.monthly_revenue,
            upcomingReservations: (data.upcoming_reservations || []).map(mapReservation),
        };
    },
};

export default dashboardService;
