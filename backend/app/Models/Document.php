<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Document extends Model
{
    use HasFactory;

    protected $fillable = [
        'car_id',
        'reservation_id',
        'type',
        'name',
        'file_url',
        'expiry_date',
        'status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'expiry_date' => 'date',
        ];
    }

    // ─── Relations ──────────────────────────────────────────

    public function car(): BelongsTo
    {
        return $this->belongsTo(Car::class);
    }

    public function reservation(): BelongsTo
    {
        return $this->belongsTo(Reservation::class);
    }

    // ─── Business Logic ─────────────────────────────────────

    /**
     * Compute the document status based on expiry_date.
     * 'expired' → past date | 'expiring' → within 30 days | 'valid' → otherwise
     */
    public function computeStatus(): string
    {
        if (!$this->expiry_date) {
            return 'valid';
        }

        $expiry = Carbon::parse($this->expiry_date);

        if ($expiry->isPast()) {
            return 'expired';
        }

        if ($expiry->diffInDays(now(), false) <= 30 && !$expiry->isPast()) {
            return 'expiring';
        }

        return 'valid';
    }
}
