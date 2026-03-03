<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreReservationRequest;
use App\Http\Requests\UpdateReservationRequest;
use App\Models\Car;
use App\Models\Reservation;
use App\Traits\ApiResponse;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReservationController extends Controller
{
    use ApiResponse;

    /**
     * GET /api/reservations
     */
    public function index(Request $request): JsonResponse
    {
        $query = Reservation::with('car')->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $reservations = $query->paginate(100);
        return $this->successResponse($reservations);
    }

    /**
     * GET /api/reservations/{id}
     */
    public function show(Reservation $reservation): JsonResponse
    {
        return $this->successResponse($reservation->load('car'));
    }

    /**
     * POST /api/reservations (Public)
     */
    public function store(StoreReservationRequest $request): JsonResponse
    {
        $data = $request->validated();
        $car = Car::findOrFail($data['car_id']);

        // 1. Check for Overlaps
        if ($this->hasOverlap($data['car_id'], $data['pickup_date'], $data['return_date'])) {
            return $this->errorResponse('The car is already reserved for the selected dates.', null, 422);
        }

        // 2. Calculate Total Price
        $data['total_price'] = $this->calculateTotalPrice($car, $data['pickup_date'], $data['return_date']);
        $data['status'] = 'pending';

        // 3. Assign User if authenticated, else Guest info
        if (auth()->check()) {
            $user = auth()->user();
            $data['user_id'] = $user->id;
            $data['customer_name'] = $user->name;
            $data['customer_email'] = $user->email;
            $data['customer_phone'] = $user->phone ?? $data['customer_phone'] ?? '';
        }

        $reservation = Reservation::create($data);

        return $this->successResponse($reservation->load('car'), 'Reservation created successfully', 201);
    }

    /**
     * PUT /api/reservations/{id}
     */
    public function update(UpdateReservationRequest $request, Reservation $reservation): JsonResponse
    {
        $data = $request->validated();
        
        $carId = $data['car_id'] ?? $reservation->car_id;
        $pickupDate = $data['pickup_date'] ?? $reservation->pickup_date->toDateString();
        $returnDate = $data['return_date'] ?? $reservation->return_date->toDateString();

        // 1. Check for Overlaps (excluding current reservation)
        if ($this->hasOverlap($carId, $pickupDate, $returnDate, $reservation->id)) {
            return $this->errorResponse('The car is already reserved for the selected dates.', null, 422);
        }

        // 2. Recalculate Price if car or dates changed
        if (isset($data['car_id']) || isset($data['pickup_date']) || isset($data['return_date'])) {
            $car = Car::findOrFail($carId);
            $data['total_price'] = $this->calculateTotalPrice($car, $pickupDate, $returnDate);
        }

        $reservation->update($data);

        return $this->successResponse($reservation->load('car'), 'Reservation updated successfully');
    }

    /**
     * PATCH /api/reservations/{id}/status
     */
    public function changeStatus(Request $request, Reservation $reservation): JsonResponse
    {
        $request->validate([
            'status' => ['required', 'in:pending,confirmed,refused,active,completed,cancelled'],
        ]);

        $reservation->update(['status' => $request->status]);

        return $this->successResponse($reservation->load('car'), 'Reservation status updated successfully');
    }

    /**
     * DELETE /api/reservations/{id}
     */
    public function destroy(Reservation $reservation): JsonResponse
    {
        $reservation->delete();
        return $this->successResponse(null, 'Reservation deleted successfully');
    }

    // ─── Private Helpers ──────────────────────────────────────────────

    /**
     * Check if there is an overlapping reservation for the given car and dates.
     * Logic from BACKEND_API_DOCUMENTATION_LARAVEL.md.
     */
    private function hasOverlap(int $carId, string $pickupDate, string $returnDate, ?int $excludeId = null): bool
    {
        return Reservation::where('car_id', $carId)
            ->whereIn('status', ['confirmed', 'active'])
            ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
            ->where(function ($q) use ($pickupDate, $returnDate) {
                $q->whereBetween('pickup_date', [$pickupDate, $returnDate])
                  ->orWhereBetween('return_date', [$pickupDate, $returnDate])
                  ->orWhere(function ($q2) use ($pickupDate, $returnDate) {
                      $q2->where('pickup_date', '<=', $pickupDate)
                         ->where('return_date', '>=', $returnDate);
                  });
            })
            ->exists();
    }

    /**
     * Calculate total price based on days and price per day.
     */
    private function calculateTotalPrice(Car $car, string $pickupDate, string $returnDate): float
    {
        $pickup = Carbon::parse($pickupDate);
        $return = Carbon::parse($returnDate);
        
        $days = (int) $pickup->diffInDays($return);
        
        // Ensure at least 1 day
        if ($days <= 0) $days = 1; 
        
        return $days * $car->price_per_day;
    }
}
