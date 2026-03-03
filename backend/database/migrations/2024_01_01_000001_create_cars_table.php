<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cars', function (Blueprint $table) {
            $table->id();
            $table->string('name');                             // Ex: "Dacia Duster"
            $table->string('brand');                            // Ex: "Dacia"
            $table->string('model');                            // Ex: "Duster"
            $table->integer('year');                            // Ex: 2024
            $table->decimal('price_per_day', 10, 2);           // Prix/jour MAD
            $table->enum('transmission', ['automatic', 'manual']);
            $table->enum('fuel_type', ['petrol', 'diesel', 'hybrid', 'electric']);
            $table->integer('seats');
            $table->integer('doors');
            $table->integer('luggage');
            $table->boolean('has_ac')->default(true);
            $table->boolean('available')->default(true);        // Calculé via réservations
            $table->string('image')->nullable();                // Image principale
            $table->json('images')->nullable();                 // ["url1", "url2"]
            $table->json('features')->nullable();               // ["GPS", "Bluetooth"]
            $table->string('license_plate')->unique();
            $table->string('vin')->unique();
            $table->integer('mileage')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cars');
    }
};
