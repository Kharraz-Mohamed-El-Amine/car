<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'reservation_id' => ['required', 'exists:reservations,id'],
            'amount'         => ['required', 'numeric', 'min:0'],
            'payment_method' => ['required', 'in:cash,card,bank_transfer,online'],
            'transaction_id' => ['nullable', 'string', 'max:255'],
            'status'         => ['required', 'in:pending,completed,refunded'],
            'notes'          => ['nullable', 'string'],
        ];
    }
}
