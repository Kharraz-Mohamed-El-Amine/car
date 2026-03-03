import api from '@/lib/axios';
import { Car, ApiResponse } from '@/types';

/**
 * Mapping helper to convert Laravel snake_case to Frontend camelCase if needed.
 * Note: If the backend already returns camelCase or if you prefer to keep snake_case in Types,
 * you can adjust the interfaces in src/types/index.ts.
 */
const mapCar = (car: any): Car => ({
    id: car.id,
    name: car.name,
    brand: car.brand,
    model: car.model,
    year: car.year,
    pricePerDay: car.price_per_day,
    transmission: car.transmission,
    fuelType: car.fuel_type,
    seats: car.seats,
    doors: car.doors,
    luggage: car.luggage,
    hasAC: !!car.has_ac,
    available: !!car.available,
    image: car.image,
    images: car.images || [],
    features: car.features || [],
    licensePlate: car.license_plate,
    vin: car.vin,
    mileage: car.mileage,
    createdAt: car.created_at,
    updatedAt: car.updated_at,
});

export const carService = {
    /**
     * Get all cars with optional filters
     */
    async getAll(params?: Record<string, any>): Promise<Car[]> {
        const response = await api.get<ApiResponse<any>>('/cars', { params });

        // Check if it's paginated (Laravel default for index)
        const data = response.data.data;
        const carsArray = Array.isArray(data) ? data : (data.data || []);

        return carsArray.map(mapCar);
    },

    /**
     * Get a single car by ID
     */
    async getById(id: string | number): Promise<Car> {
        const response = await api.get<ApiResponse<any>>(`/cars/${id}`);
        return mapCar(response.data.data);
    },

    /**
     * Create a new car
     */
    async create(formData: FormData): Promise<Car> {
        const response = await api.post<ApiResponse<any>>('/cars', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return mapCar(response.data.data);
    },

    /**
     * Update an existing car
     * Tip: Laravel often requires _method=PUT in a POST request for multipart/form-data updates
     */
    async update(id: string | number, formData: FormData): Promise<Car> {
        // Append _method if not present for Laravel PUT support with files
        if (!formData.has('_method')) {
            formData.append('_method', 'PUT');
        }

        const response = await api.post<ApiResponse<any>>(`/cars/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return mapCar(response.data.data);
    },

    /**
     * Delete a car
     */
    async delete(id: string | number): Promise<void> {
        await api.delete<ApiResponse<null>>(`/cars/${id}`);
    },
};

export default carService;
