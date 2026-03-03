<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SiteSettingController extends Controller
{
    use ApiResponse;

    /**
     * GET /api/settings  (Public)
     * Returns the singleton site settings record.
     */
    public function index(): JsonResponse
    {
        $settings = SiteSetting::getSettings();

        // Resolve logo to full public URL
        $data         = $settings->toArray();
        $data['logo'] = $settings->logo ? Storage::url($settings->logo) : null;

        return $this->successResponse($data);
    }

    /**
     * PUT /api/settings  (Auth)
     * Update the singleton site settings record.
     */
    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'company_name'      => ['sometimes', 'required', 'string', 'max:255'],
            'legal_name'        => ['sometimes', 'nullable', 'string', 'max:255'],
            'tax_id'            => ['sometimes', 'nullable', 'string', 'max:255'],
            'primary_color'     => ['sometimes', 'string', 'max:20'],
            'secondary_color'   => ['sometimes', 'string', 'max:20'],
            'phone'             => ['sometimes', 'nullable', 'string', 'max:50'],
            'whatsapp'          => ['sometimes', 'nullable', 'string', 'max:50'],
            'email'             => ['sometimes', 'nullable', 'email'],
            'address'           => ['sometimes', 'nullable', 'string', 'max:500'],
            'city'              => ['sometimes', 'nullable', 'string', 'max:255'],
            'country'           => ['sometimes', 'nullable', 'string', 'max:255'],
            'map_url'           => ['sometimes', 'nullable', 'url'],
            'facebook'          => ['sometimes', 'nullable', 'string', 'max:255'],
            'instagram'         => ['sometimes', 'nullable', 'string', 'max:255'],
            'twitter'           => ['sometimes', 'nullable', 'string', 'max:255'],
            'working_hours'     => ['sometimes', 'nullable', 'string', 'max:255'],
            'default_language'  => ['sometimes', 'in:en,fr,ar'],
            'currency'          => ['sometimes', 'string', 'max:10'],
            'contract_terms'    => ['sometimes', 'nullable', 'array'],
        ]);

        $settings = SiteSetting::getSettings();
        $settings->update($validated);

        $data         = $settings->fresh()->toArray();
        $data['logo'] = $settings->logo ? Storage::url($settings->logo) : null;

        return $this->successResponse($data, 'Settings updated successfully');
    }

    /**
     * POST /api/settings/logo  (Auth)
     * Upload the company logo.
     */
    public function uploadLogo(Request $request): JsonResponse
    {
        $request->validate([
            'logo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp,svg', 'max:2048'],
        ]);

        $settings = SiteSetting::getSettings();

        // Delete old logo
        if ($settings->logo && Storage::disk('public')->exists($settings->logo)) {
            Storage::disk('public')->delete($settings->logo);
        }

        // Always store as settings/logo.png for a stable URL
        $path = $request->file('logo')->storeAs('settings', 'logo.png', 'public');
        $settings->update(['logo' => $path]);

        return $this->successResponse(
            ['logo' => Storage::url($path)],
            'Logo uploaded successfully'
        );
    }
}
