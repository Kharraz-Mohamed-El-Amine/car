<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMaintenanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'car_id'             => ['sometimes', 'exists:cars,id'],
            'type'               => ['sometimes', 'in:oil_change,tire_rotation,brake_service,general_service,repair,inspection,other'],
            'description'        => ['sometimes', 'string'],
            'cost'               => ['sometimes', 'numeric', 'min:0'],
            'mileage_at_service' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'scheduled_date'     => ['sometimes', 'date'],
            'completed_date'     => ['sometimes', 'nullable', 'date', 'after_or_equal:scheduled_date'],
            'status'             => ['sometimes', 'in:scheduled,in_progress,completed,cancelled'],
            'vendor'             => ['sometimes', 'nullable', 'string', 'max:255'],
            'notes'              => ['sometimes', 'string'],
        ];
    }
}
