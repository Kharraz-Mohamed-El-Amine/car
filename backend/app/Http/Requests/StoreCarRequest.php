<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCarRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // ── Requis ──────────────────────────────────────────
            'name'          => ['required', 'string', 'max:255'],
            'brand'         => ['required', 'string', 'max:255'],
            'model'         => ['required', 'string', 'max:255'],
            'year'          => ['required', 'integer', 'min:1900', 'max:' . (date('Y') + 1)],
            'price_per_day' => ['required', 'numeric', 'min:0'],
            'transmission'  => ['required', 'in:automatic,manual'],
            'fuel_type'     => ['required', 'in:petrol,diesel,hybrid,electric'],
            'seats'         => ['required', 'integer', 'min:1', 'max:20'],
            'doors'         => ['required', 'integer', 'min:1', 'max:6'],
            'luggage'       => ['required', 'integer', 'min:0'],
            'license_plate' => ['required', 'string', 'max:255', 'unique:cars,license_plate'],
            'vin'           => ['required', 'string', 'max:255', 'unique:cars,vin'],

            // ── Optionnel ────────────────────────────────────────
            'has_ac'        => ['sometimes', 'boolean'],
            'mileage'       => ['sometimes', 'integer', 'min:0'],
            'features'      => ['sometimes', 'nullable', 'string'],   // JSON string

            // ── Images ──────────────────────────────────────────
            'image'         => ['sometimes', 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'images'        => ['sometimes', 'nullable', 'array'],
            'images.*'      => ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ];
    }
}
