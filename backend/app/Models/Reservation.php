<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Reservation extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'car_id',
        'customer_name',
        'customer_email',
        'customer_phone',
        'customer_id_number',
        'pickup_date',
        'return_date',
        'actual_return_date',
        'pickup_location',
        'return_location',
        'total_price',
        'status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'user_id'             => 'integer',
            'pickup_date'         => 'date',
            'return_date'         => 'date',
            'actual_return_date'  => 'date',
            'total_price'         => 'decimal:2',
        ];
    }

    // ─── Relations ──────────────────────────────────────────

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function car(): BelongsTo
    {
        return $this->belongsTo(Car::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function contract(): HasOne
    {
        return $this->hasOne(Contract::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(Document::class);
    }
}
