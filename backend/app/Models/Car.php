<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Car extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'brand',
        'model',
        'year',
        'price_per_day',
        'transmission',
        'fuel_type',
        'seats',
        'doors',
        'luggage',
        'has_ac',
        'available',
        'image',
        'images',
        'features',
        'license_plate',
        'vin',
        'mileage',
    ];

    protected function casts(): array
    {
        return [
            'year'          => 'integer',
            'price_per_day' => 'decimal:2',
            'seats'         => 'integer',
            'doors'         => 'integer',
            'luggage'       => 'integer',
            'has_ac'        => 'boolean',
            'available'     => 'boolean',
            'images'        => 'array',
            'features'      => 'array',
            'mileage'       => 'integer',
        ];
    }

    // ─── Relations ──────────────────────────────────────────

    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(Document::class);
    }

    public function maintenanceRecords(): HasMany
    {
        return $this->hasMany(MaintenanceRecord::class);
    }
}
