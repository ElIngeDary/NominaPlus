<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\CompanySetting;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

final class EmployeeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $settings = CompanySetting::query()->first();
        $baseSalary = (float) $this->base_salary;
        $appliesIess = (bool) ($this->contractType?->applies_iess ?? true);

        $personalRate = $appliesIess ? (float) ($settings?->iess_personal_rate ?? 0.0945) : 0.0;
        $employerRate = $appliesIess
            ? (float) ($settings?->iess_patronal_rate ?? $settings?->iess_employer_rate ?? 0.1115)
            : 0.0;

        $iessPersonal = round($baseSalary * $personalRate, 2);
        $iessEmployer = round($baseSalary * $employerRate, 2);

        return [
            'id' => $this->id,
            'employee_code' => $this->employee_code,
            'cedula' => $this->cedula,
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'full_name' => $this->full_name,
            'birth_date' => $this->birth_date?->toDateString(),
            'age' => $this->age,
            'gender' => $this->gender,
            'email' => $this->email,
            'phone' => $this->phone,
            'address' => $this->address,

            // Estructura anidada (ideal para API)
            'department' => [
                'id' => $this->position?->department?->id,
                'name' => $this->position?->department?->name,
            ],
            'position' => [
                'id' => $this->position?->id,
                'title' => $this->position?->title,
                'department' => [
                    'id' => $this->position?->department?->id,
                    'name' => $this->position?->department?->name,
                ],
            ],
            'contract_type' => [
                'id' => $this->contractType?->id,
                'name' => $this->contractType?->name,
                'applies_iess' => $appliesIess,
            ],
            'bank' => [
                'bank_name' => $this->bank_name,
                'account_type' => $this->bank_account_type,
                'account_number' => $this->bank_account_number,
            ],
            'compensation' => [
                'base_salary' => number_format($baseSalary, 2, '.', ''),
                'iess_personal_estimate' => number_format($iessPersonal, 2, '.', ''),
                'iess_employer_estimate' => number_format($iessEmployer, 2, '.', ''),
                'applies_iess' => $appliesIess,
            ],
            'benefits_preferences' => [
                'decimo_tercero_mensualizado' => (bool) $this->decimo_tercero_mensualizado,
                'decimo_cuarto_mensualizado' => (bool) $this->decimo_cuarto_mensualizado,
                'fondos_reserva_mensualizado' => (bool) $this->fondos_reserva_mensualizado,
            ],

            // Alias planos para lectura directa en formularios/tablas
            'base_salary' => $baseSalary,
            'bank_name' => $this->bank_name,
            'bank_account_type' => $this->bank_account_type,
            'bank_account_number' => $this->bank_account_number,
            'decimo_tercero_mensualizado' => (bool) $this->decimo_tercero_mensualizado,
            'decimo_cuarto_mensualizado' => (bool) $this->decimo_cuarto_mensualizado,
            'fondos_reserva_mensualizado' => (bool) $this->fondos_reserva_mensualizado,

            'hire_date' => $this->hire_date?->toDateString(),
            'termination_date' => $this->termination_date?->toDateString(),
            'status' => $this->status,
        ];
    }
}