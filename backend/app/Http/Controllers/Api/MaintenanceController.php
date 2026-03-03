<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMaintenanceRequest;
use App\Http\Requests\UpdateMaintenanceRequest;
use App\Models\MaintenanceRecord;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;

class MaintenanceController extends Controller
{
    use ApiResponse;

    /**
     * GET /api/maintenance
     */
    public function index(): JsonResponse
    {
        $records = MaintenanceRecord::with('car')->latest()->paginate(15);
        return $this->successResponse($records);
    }

    /**
     * POST /api/maintenance
     */
    public function store(StoreMaintenanceRequest $request): JsonResponse
    {
        $record = MaintenanceRecord::create($request->validated());
        return $this->successResponse($record->load('car'), 'Maintenance record created successfully', 201);
    }

    /**
     * GET /api/maintenance/{id}
     */
    public function show(MaintenanceRecord $maintenance): JsonResponse
    {
        return $this->successResponse($maintenance->load('car'));
    }

    /**
     * PUT /api/maintenance/{id}
     */
    public function update(UpdateMaintenanceRequest $request, MaintenanceRecord $maintenance): JsonResponse
    {
        $maintenance->update($request->validated());
        return $this->successResponse($maintenance->load('car'), 'Maintenance record updated successfully');
    }

    /**
     * DELETE /api/maintenance/{id}
     */
    public function destroy(MaintenanceRecord $maintenance): JsonResponse
    {
        $maintenance->delete();
        return $this->successResponse(null, 'Maintenance record deleted successfully');
    }
}
