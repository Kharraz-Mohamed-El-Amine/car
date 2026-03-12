<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCarRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        // Get the car id from the route parameter (handles both ID and Model instance)
        $car = $this->route('car');
        $carId = $car instanceof \App\Models\Car ? $car->id : $car;

        return [
            // ── Tous optionnels en PUT/PATCH ─────────────────────
            'name'          => ['sometimes', 'required', 'string', 'max:255'],
            'brand'         => ['sometimes', 'required', 'string', 'max:255'],
            'model'         => ['sometimes', 'required', 'string', 'max:255'],
            'year'          => ['sometimes', 'required', 'integer', 'min:1900', 'max:' . (date('Y') + 1)],
            'price_per_day' => ['sometimes', 'required', 'numeric', 'min:0'],
            'transmission'  => ['sometimes', 'required', 'in:automatic,manual'],
            'fuel_type'     => ['sometimes', 'required', 'in:petrol,diesel,hybrid,electric'],
            'seats'         => ['sometimes', 'required', 'integer', 'min:1', 'max:20'],
            'doors'         => ['sometimes', 'required', 'integer', 'min:1', 'max:6'],
            'luggage'       => ['sometimes', 'required', 'integer', 'min:0'],

            // Unique ignoring the current record
            'license_plate' => ['sometimes', 'required', 'string', 'max:255', "unique:cars,license_plate,{$carId}"],
            'vin'           => ['sometimes', 'required', 'string', 'max:255', "unique:cars,vin,{$carId}"],

            'has_ac'        => ['sometimes', 'boolean'],
            'available'     => ['sometimes', 'boolean'],
            'mileage'       => ['sometimes', 'integer', 'min:0'],
            'features'      => ['sometimes', 'nullable', 'string'],

            // ── Images ──────────────────────────────────────────
            'image'            => ['sometimes', 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'images'           => ['sometimes', 'nullable', 'array'],
            'images.*'         => ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'deleted_images'   => ['sometimes', 'nullable', 'array'],
            'deleted_images.*' => ['string'],
        ];
    }
}
