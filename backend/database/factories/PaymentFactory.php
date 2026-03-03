<?php

namespace Database\Factories;

use App\Models\Reservation;
use Illuminate\Database\Eloquent\Factories\Factory;

class PaymentFactory extends Factory
{
    public function definition(): array
    {
        return [
            'reservation_id' => Reservation::factory(),
            'amount'         => 1000,
            'method'         => $this->faker->randomElement(['cash', 'card', 'transfer']),
            'reference'      => strtoupper($this->faker->bothify('REF-#####')),
            'status'         => 'paid',
            'paid_at'        => now(),
            'notes'          => 'Paiement effectué en agence.',
        ];
    }
}
