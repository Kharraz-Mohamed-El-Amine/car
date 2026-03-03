<?php

namespace Tests\Feature;

use App\Models\Car;
use App\Models\Reservation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReservationTest extends TestCase
{
    use RefreshDatabase;

    protected $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin = User::factory()->create(['role' => 'admin']);
    }

    public function test_guest_can_create_reservation_and_price_is_calculated()
    {
        $car = Car::factory()->create(['price_per_day' => 100]);

        $response = $this->postJson('/api/reservations', [
            'car_id'             => $car->id,
            'customer_name'      => 'John Doe',
            'customer_email'     => 'john@example.com',
            'customer_phone'     => '123456789',
            'customer_id_number' => 'ABC12345',
            'pickup_date'        => now()->addDays(1)->toDateString(),
            'return_date'        => now()->addDays(5)->toDateString(),
            'pickup_location'    => 'Airport',
            'return_location'    => 'Airport',
        ]);

        $response->assertStatus(201);
        
        // Check total_price (4 days * 100 = 400)
        // Note: dependent on DB driver, value might be string "400.00" or number 400
        $this->assertEquals(400, $response->json('data.total_price'));
        $this->assertEquals('pending', $response->json('data.status'));
        $this->assertEquals($car->id, $response->json('data.car_id'));
    }

    public function test_reservation_overlap_is_prevented()
    {
        $car = Car::factory()->create();

        // Already confirmed reservation: From Day 2 to Day 6
        Reservation::factory()->create([
            'car_id'      => $car->id,
            'pickup_date' => now()->addDays(2)->toDateString(),
            'return_date' => now()->addDays(6)->toDateString(),
            'status'      => 'confirmed',
        ]);

        // Overlapping request: From Day 4 to Day 8
        $response = $this->postJson('/api/reservations', [
            'car_id'             => $car->id,
            'customer_name'      => 'Jane Doe',
            'customer_email'     => 'jane@example.com',
            'customer_phone'     => '987654321',
            'customer_id_number' => 'XYZ98765',
            'pickup_date'        => now()->addDays(4)->toDateString(),
            'return_date'        => now()->addDays(8)->toDateString(),
            'pickup_location'    => 'City',
            'return_location'    => 'City',
        ]);

        $response->assertStatus(422)
                 ->assertJsonPath('message', 'The car is already reserved for the selected dates.');
    }

    public function test_status_change_updates_car_availability()
    {
        $car = Car::factory()->create(['available' => true]);
        $reservation = Reservation::factory()->create([
            'car_id' => $car->id,
            'status' => 'pending'
        ]);

        // 1. Pending -> Confirmed : Car becomes unavailable
        $this->actingAs($this->admin, 'sanctum')
             ->patchJson("/api/reservations/{$reservation->id}/status", ['status' => 'confirmed'])
             ->assertStatus(200);

        $this->assertFalse($car->fresh()->available);

        // 2. Confirmed -> Completed : Car becomes available again
        $this->actingAs($this->admin, 'sanctum')
             ->patchJson("/api/reservations/{$reservation->id}/status", ['status' => 'completed'])
             ->assertStatus(200);

        $this->assertTrue($car->fresh()->available);
    }
}
