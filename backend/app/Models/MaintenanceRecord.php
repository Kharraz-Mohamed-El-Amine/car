<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MaintenanceRecord extends Model
{
    use HasFactory;

    protected $fillable = [
        'car_id',
        'type',
        'description',
        'cost',
        'mileage_at_service',
        'scheduled_date',
        'completed_date',
        'status',
        'vendor',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'cost'               => 'decimal:2',
            'mileage_at_service' => 'integer',
            'scheduled_date'     => 'date',
            'completed_date'     => 'date',
        ];
    }

    // ─── Relations ──────────────────────────────────────────

    public function car(): BelongsTo
    {
        return $this->belongsTo(Car::class);
    }
}
