<?php

namespace Database\Seeders;

use App\Models\Car;
use App\Models\Payment;
use App\Models\Reservation;
use App\Models\SiteSetting;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Admin User
        User::updateOrCreate(
            ['email' => 'admin@admin.com'],
            [
                'name'     => 'Elite Admin',
                'email'    => 'admin@admin.com',
                'password' => Hash::make('password'),
                'role'     => 'admin',
            ]
        );

        // 2. Site Settings
        SiteSetting::updateOrCreate(
            [], // Singleton
            [
                'company_name'     => 'Elite Car Tanger',
                'legal_name'       => 'Elite Car Services SARL',
                'email'            => 'contact@elitecartanger.ma',
                'phone'            => '+212 539 123 456',
                'address'          => 'Avenue Mohammed V, Tanger, Maroc',
                'primary_color'    => '#1e40af', // Blue
                'secondary_color'  => '#fbbf24', // Amber
                'currency'         => 'MAD',
                'default_language' => 'fr',
            ]
        );

        // 3. Cars (10 realistic Moroccan cars)
        $cars = Car::factory()->count(10)->create();

        // 4. Reservations (20 records)
        
        // 10 Past Reservations (with completed payments)
        foreach (range(1, 10) as $i) {
            $pickup = Carbon::now()->subDays(rand(10, 60));
            $return = (clone $pickup)->addDays(rand(2, 7));
            
            $car = $cars->random();
            $days = $pickup->diffInDays($return);
            $total = $days * $car->price_per_day;

            $reservation = Reservation::factory()->create([
                'car_id'      => $car->id,
                'pickup_date' => $pickup,
                'return_date' => $return,
                'status'      => 'completed',
                'total_price' => $total,
            ]);

            // Completed Payment for past reservation
            Payment::factory()->create([
                'reservation_id' => $reservation->id,
                'amount'         => $total,
                'status'         => 'paid',
                'created_at'     => $pickup,
            ]);
        }

        // 5 Current Reservations (Active)
        foreach (range(1, 4) as $i) {
            $pickup = Carbon::now()->subDays(rand(1, 3));
            $return = Carbon::now()->addDays(rand(2, 5));
            
            $car = $cars->random();
            // Busy car is not available
            $car->update(['available' => false]);

            Reservation::factory()->create([
                'car_id'      => $car->id,
                'pickup_date' => $pickup,
                'return_date' => $return,
                'status'      => 'active',
                'total_price' => $pickup->diffInDays($return) * $car->price_per_day,
            ]);
        }

        // 6 Future Reservations (Confirmed/Pending)
        foreach (range(1, 6) as $i) {
            $pickup = Carbon::now()->addDays(rand(2, 15));
            $return = (clone $pickup)->addDays(rand(2, 5));
            
            $car = $cars->random();

            Reservation::factory()->create([
                'car_id'      => $car->id,
                'pickup_date' => $pickup,
                'return_date' => $return,
                'status'      => $this->faker()->randomElement(['confirmed', 'pending']),
                'total_price' => $pickup->diffInDays($return) * $car->price_per_day,
            ]);
        }

        echo "Demo data seeded successfully for Elite Car Tanger!\n";
    }

    private function faker()
    {
        return \Faker\Factory::create();
    }
}
