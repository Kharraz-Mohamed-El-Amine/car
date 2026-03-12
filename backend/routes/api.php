<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CarController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes — Car Rental System
|--------------------------------------------------------------------------
*/

// ── Public Routes ────────────────────────────────────────────────────────

Route::post('/login', [AuthController::class, 'login']);

// Cars (public read-only)
Route::get('/cars', [CarController::class, 'index']);
Route::get('/cars/{car}', [CarController::class, 'show']);

// Settings (public — needed before login for branding)
Route::get('/settings', [\App\Http\Controllers\Api\SiteSettingController::class, 'index']);

// Reservations (public creation)
Route::post('/reservations', [\App\Http\Controllers\Api\ReservationController::class, 'store']);

// ── Protected Routes (auth:sanctum) ──────────────────────────────────────

Route::middleware('auth:sanctum')->group(function () {

    // ── Common (Admin & Staff) ──────────────────────────────────────────
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    Route::middleware('role:admin,staff')->group(function () {
        // Cars (write)
        Route::post('/cars', [CarController::class, 'store']);
        Route::put('/cars/{car}', [CarController::class, 'update']);
        Route::delete('/cars/{car}', [CarController::class, 'destroy']);
        Route::post('/cars/{car}/images', [CarController::class, 'uploadImages']);

        // Reservations (management)
        Route::get('/reservations', [\App\Http\Controllers\Api\ReservationController::class, 'index']);
        Route::get('/reservations/{reservation}', [\App\Http\Controllers\Api\ReservationController::class, 'show']);
        Route::put('/reservations/{reservation}', [\App\Http\Controllers\Api\ReservationController::class, 'update']);
        Route::patch('/reservations/{reservation}/status', [\App\Http\Controllers\Api\ReservationController::class, 'changeStatus']);
        Route::delete('/reservations/{reservation}', [\App\Http\Controllers\Api\ReservationController::class, 'destroy']);

        // Contracts
        Route::get('/contracts', [\App\Http\Controllers\Api\ContractController::class, 'index']);
        Route::post('/contracts', [\App\Http\Controllers\Api\ContractController::class, 'store']);
        Route::get('/contracts/reservation/{reservation_id}', [\App\Http\Controllers\Api\ContractController::class, 'showByReservation']);
        Route::get('/contracts/{contract}', [\App\Http\Controllers\Api\ContractController::class, 'show']);
        Route::delete('/contracts/{contract}', [\App\Http\Controllers\Api\ContractController::class, 'destroy']);
        Route::post('/contracts/{contract}/generate-pdf', [\App\Http\Controllers\Api\ContractController::class, 'generatePdf']);

        // Maintenance
        Route::apiResource('maintenance', \App\Http\Controllers\Api\MaintenanceController::class);

        // Documents
        Route::get('/documents', [\App\Http\Controllers\Api\DocumentController::class, 'index']);
        Route::post('/documents', [\App\Http\Controllers\Api\DocumentController::class, 'store']);
        Route::delete('/documents/{document}', [\App\Http\Controllers\Api\DocumentController::class, 'destroy']);
    });

    // ── Admin Only ──────────────────────────────────────────────────────
    Route::middleware('role:admin')->group(function () {
        // Dashboard Stats
        Route::get('/dashboard/stats', [\App\Http\Controllers\Api\DashboardController::class, 'getStats']);

        // Settings (write)
        Route::put('/settings', [\App\Http\Controllers\Api\SiteSettingController::class, 'update']);
        Route::post('/settings/logo', [\App\Http\Controllers\Api\SiteSettingController::class, 'uploadLogo']);

        // Payments
        Route::get('/payments', [\App\Http\Controllers\Api\PaymentController::class, 'index']);
        Route::post('/payments', [\App\Http\Controllers\Api\PaymentController::class, 'store']);
        Route::get('/payments/{payment}', [\App\Http\Controllers\Api\PaymentController::class, 'show']);
        Route::patch('/payments/{payment}/status', [\App\Http\Controllers\Api\PaymentController::class, 'updateStatus']);
        Route::put('/payments/{payment}', [\App\Http\Controllers\Api\PaymentController::class, 'update']);
        Route::get('/payments/{payment}/receipt', [\App\Http\Controllers\Api\PaymentController::class, 'generateReceipt']);
        Route::delete('/payments/{payment}', [\App\Http\Controllers\Api\PaymentController::class, 'destroy']);
        
        // Users (future implementation placeholder or admin only read)
        // Route::apiResource('users', \App\Http\Controllers\Api\UserController::class);
    });

});
