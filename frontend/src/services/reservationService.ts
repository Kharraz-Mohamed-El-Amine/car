import api from '@/lib/axios';
import { Reservation, ApiResponse } from '@/types';

/**
 * Mapping helper to convert Laravel snake_case to Frontend camelCase.
 */
const mapReservation = (res: any): Reservation => ({
    id: res.id,
    user_id: res.user_id,
    user: res.user,
    carId: res.car_id,
    car: res.car ? {
        id: res.car.id,
        name: res.car.name,
        brand: res.car.brand,
        model: res.car.model,
        year: res.car.year,
        pricePerDay: res.car.price_per_day,
        transmission: res.car.transmission,
        fuelType: res.car.fuel_type,
        seats: res.car.seats,
        doors: res.car.doors,
        luggage: res.car.luggage,
        hasAC: !!res.car.has_ac,
        available: !!res.car.available,
        image: res.car.image,
    } : undefined,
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

export const reservationService = {
    /**
     * Get all reservations
     */
    async getAll(params?: Record<string, any>): Promise<Reservation[]> {
        const response = await api.get<ApiResponse<any>>('/reservations', { params });
        const data = response.data.data;
        const resArray = Array.isArray(data) ? data : (data.data || []);
        return resArray.map(mapReservation);
    },

    /**
     * Get a single reservation by ID
     */
    async getById(id: string | number): Promise<Reservation> {
        const response = await api.get<ApiResponse<any>>(`/reservations/${id}`);
        return mapReservation(response.data.data);
    },

    /**
     * Update reservation status
     */
    async updateStatus(id: string | number, status: string): Promise<Reservation> {
        const response = await api.patch<ApiResponse<any>>(`/reservations/${id}/status`, { status });
        return mapReservation(response.data.data);
    },

    /**
     * Create a new reservation (Public)
     */
    async create(data: {
        car_id: string | number;
        pickup_date: string;
        return_date: string;
        pickup_location?: string;
        return_location?: string;
        notes?: string;
        customer_name: string;
        customer_email: string;
        customer_phone: string;
    }): Promise<Reservation> {
        const response = await api.post<ApiResponse<any>>('/reservations', data);
        return mapReservation(response.data.data);
    },

    /**
     * Delete a reservation
     */
    async delete(id: string | number): Promise<void> {
        await api.delete<ApiResponse<null>>(`/reservations/${id}`);
    },
};

export default reservationService;
