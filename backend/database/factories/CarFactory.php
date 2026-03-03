<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class CarFactory extends Factory
{
    public function definition(): array
    {
        $moroccanCars = [
            ['brand' => 'Dacia', 'model' => 'Logan'],
            ['brand' => 'Dacia', 'model' => 'Sandero'],
            ['brand' => 'Renault', 'model' => 'Clio'],
            ['brand' => 'Peugeot', 'model' => '208'],
            ['brand' => 'Peugeot', 'model' => '308'],
            ['brand' => 'Hyundai', 'model' => 'Tucson'],
            ['brand' => 'Hyundai', 'model' => 'i10'],
            ['brand' => 'Volkswagen', 'model' => 'Golf 8'],
            ['brand' => 'Citroen', 'model' => 'C3'],
            ['brand' => 'Fiat', 'model' => '500'],
        ];

        $car = $this->faker->randomElement($moroccanCars);

        return [
            'name'          => $car['brand'] . ' ' . $car['model'],
            'brand'         => $car['brand'],
            'model'         => $car['model'],
            'year'          => $this->faker->numberBetween(2020, 2025),
            'price_per_day' => $this->faker->randomElement([250, 300, 350, 450, 600, 800]),
            'transmission'  => $this->faker->randomElement(['automatic', 'manual']),
            'fuel_type'     => $this->faker->randomElement(['diesel', 'petrol', 'hybrid']),
            'seats'         => 5,
            'doors'         => 5,
            'luggage'       => $this->faker->numberBetween(2, 4),
            'license_plate' => strtoupper($this->faker->unique()->bothify('##### | ? | ##')),
            'vin'           => strtoupper($this->faker->unique()->regexify('[A-HJ-NPR-Z0-9]{17}')),
            'available'     => true,
            'features'      => ['Air Conditioning', 'Bluetooth', 'GPS', 'USB Port'],
            'mileage'       => $this->faker->numberBetween(1000, 50000),
        ];
    }
}
