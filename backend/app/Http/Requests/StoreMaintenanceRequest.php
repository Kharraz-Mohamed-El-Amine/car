<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMaintenanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'car_id'             => ['required', 'exists:cars,id'],
            'type'               => ['required', 'in:oil_change,tire_rotation,brake_service,general_service,repair,inspection,other'],
            'description'        => ['required', 'string'],
            'cost'               => ['required', 'numeric', 'min:0'],
            'mileage_at_service' => ['nullable', 'integer', 'min:0'],
            'scheduled_date'     => ['required', 'date'],
            'completed_date'     => ['nullable', 'date', 'after_or_equal:scheduled_date'],
            'status'             => ['required', 'in:scheduled,in_progress,completed,cancelled'],
            'vendor'             => ['nullable', 'string', 'max:255'],
            'notes'              => ['nullable', 'string'],
        ];
    }
}
