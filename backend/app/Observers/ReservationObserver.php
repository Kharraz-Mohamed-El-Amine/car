<?php

namespace App\Observers;

use App\Models\Reservation;

class ReservationObserver
{
    /**
     * Handle the Reservation "updated" event.
     */
    public function updated(Reservation $reservation): void
    {
        if ($reservation->isDirty('status')) {
            $this->updateCarAvailability($reservation);

            // Create payment if confirmed and none exists
            if ($reservation->status === 'confirmed' && $reservation->payments()->count() === 0) {
                $reservation->payments()->create([
                    'amount' => $reservation->total_price,
                    'status' => 'pending',
                    'method' => 'not_set',
                ]);
            }
        }
    }

    /**
     * Handle the Reservation "created" event.
     */
    public function created(Reservation $reservation): void
    {
        $this->updateCarAvailability($reservation);

        // Automaticaly create a pending payment for the full amount
        $reservation->payments()->create([
            'amount' => $reservation->total_price,
            'status' => 'pending',
            'method' => 'not_set',
        ]);
    }

    /**
     * Logic to update Car availability based on Reservation status.
     * Logic from BACKEND_API_DOCUMENTATION_LARAVEL.md:
     * - 'confirmed' or 'active' -> Car becomes unavailable.
     * - 'refused', 'completed', 'cancelled' -> Car becomes available.
     */
    protected function updateCarAvailability(Reservation $reservation): void
    {
        $car = $reservation->car;

        if (!$car) {
            return;
        }

        $unavailableStatuses = ['confirmed', 'active'];
        $availableStatuses = ['refused', 'completed', 'cancelled'];

        if (in_array($reservation->status, $unavailableStatuses)) {
            $car->available = false;
            $car->save();
        } elseif (in_array($reservation->status, $availableStatuses)) {
            // We should only make it available if there are NO other active/confirmed reservations
            // for this car right now. However, for simplicity and following the doc's strict instruction:
            $car->available = true;
            $car->save();
        }
    }
}
