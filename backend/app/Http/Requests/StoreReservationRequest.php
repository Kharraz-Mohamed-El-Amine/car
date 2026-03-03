<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreReservationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'car_id'             => ['required', 'exists:cars,id'],
            'customer_name'      => ['required', 'string', 'max:255'],
            'customer_email'     => ['required', 'email', 'max:255'],
            'customer_phone'     => ['required', 'string', 'max:20'],
            'customer_id_number' => ['nullable', 'string', 'max:50'],
            'pickup_date'        => ['required', 'date', 'after_or_equal:today'],
            'return_date'        => ['required', 'date', 'after:pickup_date'],
            'pickup_location'    => ['required', 'string', 'max:255'],
            'return_location'    => ['required', 'string', 'max:255'],
            'notes'              => ['nullable', 'string'],
        ];
    }
}
