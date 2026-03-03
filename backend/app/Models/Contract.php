<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Contract extends Model
{
    use HasFactory;

    protected $fillable = [
        'reservation_id',
        'contract_number',
        'language',
        'status',
        'start_date',
        'end_date',
        'total_price',
        'notes',
        'pdf_url',
        'signed_at',
        'signature_url',
        'terms',
    ];

    protected function casts(): array
    {
        return [
            'start_date'  => 'date',
            'end_date'    => 'date',
            'total_price' => 'decimal:2',
            'signed_at'   => 'datetime',
        ];
    }

    // ─── Auto-generate contract_number on creation ───────────

    protected static function boot(): void
    {
        parent::boot();

        static::creating(function (self $contract) {
            if (empty($contract->contract_number)) {
                $contract->contract_number = self::generateContractNumber();
            }
        });
    }

    /**
     * Generate a unique contract number like CTR-2026-0001.
     */
    public static function generateContractNumber(): string
    {
        $year        = date('Y');
        $lastContract = self::whereYear('created_at', $year)->latest()->first();
        $number      = $lastContract
            ? (int) substr($lastContract->contract_number, -4) + 1
            : 1;

        return sprintf('CTR-%s-%04d', $year, $number);
    }

    // ─── Relations ──────────────────────────────────────────

    public function reservation(): BelongsTo
    {
        return $this->belongsTo(Reservation::class);
    }
}
