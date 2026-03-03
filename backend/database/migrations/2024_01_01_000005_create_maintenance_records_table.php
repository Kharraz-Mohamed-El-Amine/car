<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('maintenance_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('car_id')->constrained()->onDelete('cascade');
            $table->enum('type', [
                'oil_change', 'tire_rotation', 'brake_service',
                'general_service', 'repair', 'inspection', 'other',
            ]);
            $table->text('description');
            $table->decimal('cost', 10, 2);
            $table->integer('mileage_at_service')->nullable();
            $table->date('scheduled_date');
            $table->date('completed_date')->nullable();
            $table->enum('status', [
                'scheduled', 'in_progress', 'completed', 'cancelled',
            ])->default('scheduled');
            $table->string('vendor')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('maintenance_records');
    }
};
