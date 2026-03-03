<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('car_id')->nullable()->constrained()->onDelete('cascade');
            $table->foreignId('reservation_id')->nullable()->constrained()->onDelete('cascade');
            $table->enum('type', [
                'insurance', 'registration', 'inspection', 'contract', 'invoice', 'other',
            ]);
            $table->string('name');
            $table->string('file_url');
            $table->date('expiry_date')->nullable();
            $table->enum('status', ['valid', 'expiring', 'expired'])->default('valid');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};
