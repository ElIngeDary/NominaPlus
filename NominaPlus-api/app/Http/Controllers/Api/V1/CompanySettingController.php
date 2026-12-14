<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\CompanySetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class CompanySettingController extends Controller
{
    public function show(): JsonResponse
    {
        $settings = CompanySetting::query()->firstOrFail();

        return response()->json([
            'data' => $settings,
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'sbu_amount' => ['required', 'numeric', 'min:1'],
            'iess_personal_rate' => ['sometimes', 'numeric', 'min:0', 'max:1'],
            'iess_patronal_rate' => ['sometimes', 'numeric', 'min:0', 'max:1'],
        ]);

        $settings = CompanySetting::query()->firstOrFail();
        $settings->update($validated);

        return response()->json([
            'message' => 'Parámetros legales actualizados correctamente.',
            'data' => $settings->fresh(),
        ]);
    }
}