<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class DocumentController extends Controller
{
    use ApiResponse;

    /**
     * GET /api/documents
     */
    public function index(Request $request): JsonResponse
    {
        $query = Document::with('car');

        if ($request->has('car_id')) {
            $query->where('car_id', $request->car_id);
        }

        if ($request->has('reservation_id')) {
            $query->where('reservation_id', $request->reservation_id);
        }

        $documents = $query->latest()->get()->map(function ($doc) {
            $data = $doc->toArray();
            $data['status'] = $doc->computeStatus();
            if ($doc->file_url) {
                $data['file_url'] = Storage::url($doc->file_url);
            }
            return $data;
        });

        return $this->successResponse($documents);
    }

    /**
     * POST /api/documents
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'name'           => ['required', 'string', 'max:255'],
            'type'           => ['required', 'string', 'max:100'],
            'file'           => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
            'car_id'         => ['nullable', 'exists:cars,id'],
            'reservation_id' => ['nullable', 'exists:reservations,id'],
            'expiry_date'    => ['nullable', 'date'],
            'notes'          => ['nullable', 'string'],
        ]);

        $path = $request->file('file')->store('documents', 'public');

        $document = Document::create([
            'name'           => $request->name,
            'type'           => $request->type,
            'file_url'       => $path,
            'car_id'         => $request->car_id,
            'reservation_id' => $request->reservation_id,
            'expiry_date'    => $request->expiry_date,
            'status'         => (new Document(['expiry_date' => $request->expiry_date]))->computeStatus(),
            'notes'          => $request->notes,
        ]);

        $document->load('car');
        $data = $document->toArray();
        $data['file_url'] = Storage::url($document->file_url);

        return $this->successResponse($data, 'Document uploaded successfully', 201);
    }

    /**
     * DELETE /api/documents/{id}
     */
    public function destroy(Document $document): JsonResponse
    {
        if ($document->file_url) {
            Storage::disk('public')->delete($document->file_url);
        }

        $document->delete();
        return $this->successResponse(null, 'Document deleted successfully');
    }
}
