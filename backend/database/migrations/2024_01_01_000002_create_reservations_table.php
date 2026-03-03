<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reservations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('car_id')->constrained()->onDelete('cascade');
            $table->string('customer_name');
            $table->string('customer_email');
            $table->string('customer_phone');
            $table->string('customer_id_number');               // CIN/Passeport
            $table->date('pickup_date');
            $table->date('return_date');
            $table->date('actual_return_date')->nullable();
            $table->string('pickup_location');
            $table->string('return_location');
            $table->decimal('total_price', 10, 2);              // Calculé automatiquement
            $table->enum('status', [
                'pending', 'confirmed', 'refused', 'active', 'completed', 'cancelled',
            ])->default('pending');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reservations');
    }
};
