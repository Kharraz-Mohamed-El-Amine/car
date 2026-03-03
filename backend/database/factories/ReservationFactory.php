<?php

namespace Database\Factories;

use App\Models\Car;
use Illuminate\Database\Eloquent\Factories\Factory;

class ReservationFactory extends Factory
{
    public function definition(): array
    {
        return [
            'car_id'             => Car::factory(),
            'customer_name'      => $this->faker->name(),
            'customer_email'     => $this->faker->safeEmail(),
            'customer_phone'     => $this->faker->phoneNumber(),
            'customer_id_number' => $this->faker->bothify('??######'),
            'pickup_date'        => now()->addDays(1),
            'return_date'        => now()->addDays(3),
            'pickup_location'    => $this->faker->city(),
            'return_location'    => $this->faker->city(),
            'total_price'        => 200,
            'status'             => 'pending',
        ];
    }
}
