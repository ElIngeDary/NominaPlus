<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\CompanySetting;
use App\Models\ContractType;
use App\Models\Department;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class CatalogController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'settings' => CompanySetting::query()->first(),
            'departments' => Department::query()->where('is_active', true)->with('positions')->get(),
            'contract_types' => ContractType::query()->where('is_active', true)->get(),
        ]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $settings = CompanySetting::query()->firstOrFail();

        $validated = $request->validate([
            'company_name' => ['sometimes', 'string', 'max:150'],
            'ruc' => ['sometimes', 'string', 'size:13'],
            'sector_name' => ['sometimes', 'string', 'max:100'],
            'region' => ['sometimes', 'in:costa,sierra'],
            'sbu_amount' => ['sometimes', 'numeric', 'min:1'],
            'iess_personal_rate' => ['sometimes', 'numeric', 'min:0', 'max:1'],
            'iess_employer_rate' => ['sometimes', 'numeric', 'min:0', 'max:1'],
            'reserve_fund_rate' => ['sometimes', 'numeric', 'min:0', 'max:1'],
            'overtime_50_multiplier' => ['sometimes', 'numeric', 'min:1'],
            'overtime_100_multiplier' => ['sometimes', 'numeric', 'min:1'],
        ]);

        $settings->update($validated);

        return response()->json([
            'message' => 'Parámetros globales actualizados correctamente.',
            'data' => $settings,
        ]);
    }

    public function storePosition(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'department_id' => ['required', 'integer', 'exists:departments,id'],
            'title' => ['required', 'string', 'max:120'],
        ]);

        $position = \App\Models\Position::query()->firstOrCreate([
            'department_id' => $validated['department_id'],
            'title' => trim($validated['title']),
        ]);

        $position->load('department:id,name');

        return response()->json([
            'message' => 'Cargo creado correctamente.',
            'data' => [
                'id' => $position->id,
                'title' => $position->title,
                'department_id' => $position->department_id,
                'department_name' => $position->department?->name,
            ],
        ], 201);
    }
}