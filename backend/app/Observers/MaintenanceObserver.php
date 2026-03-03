<?php

namespace App\Observers;

use App\Models\MaintenanceRecord;

class MaintenanceObserver
{
    /**
     * Handle the MaintenanceRecord "updated" event.
     */
    public function updated(MaintenanceRecord $record): void
    {
        if ($record->isDirty('status')) {
            $this->syncCarAvailability($record);
        }
    }

    /**
     * Handle the MaintenanceRecord "created" event.
     */
    public function created(MaintenanceRecord $record): void
    {
        $this->syncCarAvailability($record);
    }

    /**
     * Logic to sync Car availability.
     * If maintenance is 'in_progress', car becomes unavailable.
     * If it moves to other statuses, it could become available again
     * (considering that ReservationObserver also handles availability).
     */
    protected function syncCarAvailability(MaintenanceRecord $record): void
    {
        $car = $record->car;
        if (!$car) return;

        try {
            if ($record->status === 'in_progress') {
                $car->available = false;
                $car->save();
            } elseif ($record->status === 'completed' || $record->status === 'cancelled') {
                // Check if there are other maintenance tasks in progress for this car
                $otherInProgress = MaintenanceRecord::where('car_id', $car->id)
                    ->where('id', '!=', $record->id)
                    ->where('status', 'in_progress')
                    ->exists();

                if (!$otherInProgress) {
                    $car->available = true;
                    $car->save();
                }
            }
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Erreur lors de la mise à jour de la disponibilité de la voiture (MaintenanceObserver) : ' . $e->getMessage(), [
                'car_id' => $car->id,
                'maintenance_id' => $record->id,
                'status' => $record->status
            ]);
        }
    }
}
