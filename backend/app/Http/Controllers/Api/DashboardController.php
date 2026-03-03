<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Car;
use App\Models\Payment;
use App\Models\Reservation;
use App\Traits\ApiResponse;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    use ApiResponse;

    /**
     * GET /api/dashboard/stats
     */
    public function getStats(): JsonResponse
    {
        $totalCars = Car::count();
        $activeReservations = Reservation::where('status', 'active')->count();

        // Monthly revenue: Sum of completed payments in current month
        $monthlyRevenue = Payment::where('status', 'completed')
            ->whereMonth('created_at', Carbon::now()->month)
            ->whereYear('created_at', Carbon::now()->year)
            ->sum('amount');

        // Next 5 upcoming reservations
        $upcomingReservations = Reservation::with('car')
            ->where('pickup_date', '>=', Carbon::today())
            ->whereIn('status', ['pending', 'confirmed'])
            ->orderBy('pickup_date', 'asc')
            ->limit(5)
            ->get();

        return $this->successResponse([
            'total_cars'            => $totalCars,
            'active_reservations'   => $activeReservations,
            'monthly_revenue'       => $monthlyRevenue,
            'upcoming_reservations' => $upcomingReservations,
        ]);
    }
}
