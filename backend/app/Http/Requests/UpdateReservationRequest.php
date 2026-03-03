<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateReservationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'car_id'             => ['sometimes', 'exists:cars,id'],
            'customer_name'      => ['sometimes', 'string', 'max:255'],
            'customer_email'     => ['sometimes', 'email', 'max:255'],
            'customer_phone'     => ['sometimes', 'string', 'max:20'],
            'customer_id_number' => ['sometimes', 'string', 'max:50'],
            'pickup_date'        => ['sometimes', 'date', 'after_or_equal:today'],
            'return_date'        => ['sometimes', 'date', 'after:pickup_date'],
            'pickup_location'    => ['sometimes', 'string', 'max:255'],
            'return_location'    => ['sometimes', 'string', 'max:255'],
            'notes'              => ['nullable', 'string'],
        ];
    }
}
