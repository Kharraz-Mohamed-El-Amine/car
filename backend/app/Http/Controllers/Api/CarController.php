<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCarRequest;
use App\Http\Requests\UpdateCarRequest;
use App\Models\Car;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CarController extends Controller
{
    use ApiResponse;

    /**
     * GET /api/cars
     * List all cars with optional filters.
     *
     * Query params: available, transmission, fuel_type, minPrice, maxPrice, search, page, limit
     */
    public function index(Request $request): JsonResponse
    {
        $query = Car::query();

        // ── Filters ──────────────────────────────────────────
        if ($request->has('available')) {
            $query->where('available', filter_var($request->available, FILTER_VALIDATE_BOOLEAN));
        }

        if ($request->filled('transmission')) {
            $query->where('transmission', $request->transmission);
        }

        if ($request->filled('fuel_type')) {
            $query->where('fuel_type', $request->fuel_type);
        }

        if ($request->filled('minPrice')) {
            $query->where('price_per_day', '>=', $request->minPrice);
        }

        if ($request->filled('maxPrice')) {
            $query->where('price_per_day', '<=', $request->maxPrice);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('brand', 'like', "%{$search}%")
                  ->orWhere('model', 'like', "%{$search}%");
            });
        }

        $limit = (int) $request->get('limit', 15);
        $cars  = $query->paginate($limit);

        // Map image URLs to full public URLs
        $cars->getCollection()->transform(fn (Car $car) => $this->formatCar($car));

        return $this->successResponse($cars);
    }

    /**
     * GET /api/cars/{id}
     */
    public function show(Car $car): JsonResponse
    {
        return $this->successResponse($this->formatCar($car));
    }

    /**
     * POST /api/cars
     * Store a new car with optional image uploads.
     */
    public function store(StoreCarRequest $request): JsonResponse
    {
        $data = $request->validated();

        // ── Image principale ─────────────────────────────────
        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('cars', 'public');
        }

        // ── Images multiples ─────────────────────────────────
        if ($request->hasFile('images')) {
            $paths = [];
            foreach ($request->file('images') as $file) {
                $paths[] = $file->store('cars', 'public');
            }
            $data['images'] = $paths;
        }

        // ── Features (JSON string → array) ───────────────────
        if (isset($data['features']) && is_string($data['features'])) {
            $data['features'] = json_decode($data['features'], true) ?? [];
        }

        $car = Car::create($data);

        return $this->successResponse($this->formatCar($car), 'Car created successfully', 201);
    }

    /**
     * PUT /api/cars/{id}
     * Update a car with optional new images.
     */
    public function update(UpdateCarRequest $request, Car $car): JsonResponse
    {
        $data = $request->validated();

        // ── Image principale ─────────────────────────────────
        if ($request->hasFile('image')) {
            // Delete old image if it exists
            if ($car->image) {
                Storage::disk('public')->delete($car->image);
            }
            $data['image'] = $request->file('image')->store('cars', 'public');
        }

        // ── Images multiples ─────────────────────────────────
        if ($request->hasFile('images')) {
            // Delete old images
            if ($car->images) {
                foreach ($car->images as $oldPath) {
                    Storage::disk('public')->delete($oldPath);
                }
            }
            $paths = [];
            foreach ($request->file('images') as $file) {
                $paths[] = $file->store('cars', 'public');
            }
            $data['images'] = $paths;
        }

        // ── Features (JSON string → array) ───────────────────
        if (isset($data['features']) && is_string($data['features'])) {
            $data['features'] = json_decode($data['features'], true) ?? [];
        }

        $car->update($data);

        return $this->successResponse($this->formatCar($car->fresh()), 'Car updated successfully');
    }

    /**
     * DELETE /api/cars/{id}
     */
    public function destroy(Car $car): JsonResponse
    {
        // Remove stored images
        if ($car->image) {
            Storage::disk('public')->delete($car->image);
        }
        if ($car->images) {
            foreach ($car->images as $path) {
                Storage::disk('public')->delete($path);
            }
        }

        $car->delete();

        return $this->successResponse(null, 'Car deleted successfully');
    }

    /**
     * POST /api/cars/{id}/images
     * Upload additional images to an existing car.
     */
    public function uploadImages(Request $request, Car $car): JsonResponse
    {
        $request->validate([
            'images'   => ['required', 'array'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $existing = $car->images ?? [];

        foreach ($request->file('images') as $file) {
            $existing[] = $file->store('cars', 'public');
        }

        $car->update(['images' => $existing]);

        return $this->successResponse($this->formatCar($car->fresh()), 'Images uploaded successfully');
    }

    // ── Private Helpers ──────────────────────────────────────────────

    /**
     * Transform a Car model so that image paths become full public URLs.
     */
    private function formatCar(Car $car): array
    {
        $data = $car->toArray();

        $data['image'] = $car->image
            ? Storage::url($car->image)
            : null;

        $data['images'] = $car->images
            ? array_map(fn (string $p) => Storage::url($p), $car->images)
            : [];

        return $data;
    }
}
