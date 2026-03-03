<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class SiteSetting extends Model
{
    use HasFactory;

    /**
     * The primary key type is UUID (string).
     */
    protected $keyType = 'string';

    /**
     * Disable auto-incrementing since we use UUIDs.
     */
    public $incrementing = false;

    protected $fillable = [
        'id',
        'logo',
        'company_name',
        'legal_name',
        'tax_id',
        'primary_color',
        'secondary_color',
        'phone',
        'whatsapp',
        'email',
        'address',
        'city',
        'country',
        'map_url',
        'facebook',
        'instagram',
        'twitter',
        'working_hours',
        'default_language',
        'currency',
        'contract_terms',
    ];

    protected function casts(): array
    {
        return [
            'contract_terms' => 'array',
        ];
    }

    // ─── Auto-generate UUID on creation ─────────────────────

    protected static function boot(): void
    {
        parent::boot();

        static::creating(function (self $setting) {
            if (empty($setting->id)) {
                $setting->id = (string) Str::uuid();
            }
        });
    }

    // ─── Singleton helper ────────────────────────────────────

    /**
     * Get the singleton site settings record, creating it with
     * sensible defaults if it doesn't exist yet.
     */
    public static function getSettings(): self
    {
        return self::first() ?? self::create([
            'company_name'      => 'Car Rental',
            'primary_color'     => '#3B82F6',
            'secondary_color'   => '#10B981',
            'default_language'  => 'fr',
            'currency'          => 'MAD',
        ]);
    }
}
