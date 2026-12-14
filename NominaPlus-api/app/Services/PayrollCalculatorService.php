<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\CompanySetting;
use App\Models\Employee;
use Carbon\Carbon;

final class PayrollCalculatorService
{
    /**
     * Calcula todos los rubros laborales (Ecuador) para un empleado en un período específico.
     *
     * @param  array{
     *     overtime_50_hours?: float|int,
     *     overtime_100_hours?: float|int,
     *     bonuses_amount?: float|int,
     *     other_deductions_amount?: float|int
     * }  $novelties
     * @return array<string, mixed>
     */
    public function calculateForEmployee(
        Employee $employee,
        CompanySetting $settings,
        Carbon $periodEndDate,
        array $novelties = []
    ): array {
        $baseSalary = (float) $employee->base_salary;
        $hourlyRate = $baseSalary / 240;

        // 1. Horas Suplementarias (50%) y Extraordinarias (100%)
        $overtime50Hours = (float) ($novelties['overtime_50_hours'] ?? 0.0);
        $overtime100Hours = (float) ($novelties['overtime_100_hours'] ?? 0.0);
        $bonusesAmount = (float) ($novelties['bonuses_amount'] ?? 0.0);
        $otherDeductions = (float) ($novelties['other_deductions_amount'] ?? 0.0);

        $overtime50Amount = round($hourlyRate * (float) $settings->overtime_50_multiplier * $overtime50Hours, 2);
        $overtime100Amount = round($hourlyRate * (float) $settings->overtime_100_multiplier * $overtime100Hours, 2);

        // 2. Materia Gravada (Base Imponible IESS)
        $taxableIncome = round($baseSalary + $overtime50Amount + $overtime100Amount + $bonusesAmount, 2);

        // 3. Aportes al IESS según régimen del Tipo de Contrato
        $appliesIess = (bool) $employee->contractType->applies_iess;
        $personalRate = $appliesIess ? (float) $settings->iess_personal_rate : 0.0;
        $employerRate = $appliesIess ? (float) $settings->iess_employer_rate : 0.0;

        $iessPersonalAmount = round($taxableIncome * $personalRate, 2);
        $iessEmployerAmount = round($taxableIncome * $employerRate, 2);

        // 4. Beneficios Sociales (Décimo Tercero, Décimo Cuarto y Fondos de Reserva)
        $appliesBenefits = (bool) $employee->contractType->applies_benefits;

        $decimoTerceroAmount = $appliesBenefits ? round($taxableIncome / 12, 2) : 0.0;
        $decimoCuartoAmount = $appliesBenefits ? round((float) $settings->sbu_amount / 12, 2) : 0.0;

        // Fondos de Reserva (8.33%): aplica a partir del mes 13 (>= 12 meses cumplidos)
        $monthsWorked = (int) $employee->hire_date->diffInMonths($periodEndDate);
        $eligibleForReserveFund = $appliesBenefits && $monthsWorked >= 12;
        $reserveFundAmount = $eligibleForReserveFund
            ? round($taxableIncome * (float) $settings->reserve_fund_rate, 2)
            : 0.0;

        // 5. Suma de beneficios que se pagan en el rol mensual (mensualizados)
        $monthlyBenefitsIncome = 0.0;
        if ($employee->decimo_tercero_mensualizado) {
            $monthlyBenefitsIncome += $decimoTerceroAmount;
        }
        if ($employee->decimo_cuarto_mensualizado) {
            $monthlyBenefitsIncome += $decimoCuartoAmount;
        }
        if ($employee->fondos_reserva_mensualizado) {
            $monthlyBenefitsIncome += $reserveFundAmount;
        }

        // 6. Líquido a Recibir y Costo Total Empresa
        $netSalary = round($taxableIncome - $iessPersonalAmount + $monthlyBenefitsIncome - $otherDeductions, 2);
        $totalEmployerCost = round(
            $taxableIncome + $iessEmployerAmount + $decimoTerceroAmount + $decimoCuartoAmount + $reserveFundAmount,
            2
        );

        return [
            'snapshot_position_title' => $employee->position->title,
            'snapshot_department_name' => $employee->position->department->name,
            'snapshot_contract_type' => $employee->contractType->name,
            'snapshot_base_salary' => round($baseSalary, 2),
            'overtime_50_hours' => round($overtime50Hours, 2),
            'overtime_50_amount' => $overtime50Amount,
            'overtime_100_hours' => round($overtime100Hours, 2),
            'overtime_100_amount' => $overtime100Amount,
            'bonuses_amount' => round($bonusesAmount, 2),
            'taxable_income' => $taxableIncome,
            'iess_personal_rate_applied' => $personalRate,
            'iess_personal_amount' => $iessPersonalAmount,
            'iess_employer_rate_applied' => $employerRate,
            'iess_employer_amount' => $iessEmployerAmount,
            'decimo_tercero_amount' => $decimoTerceroAmount,
            'decimo_tercero_paid_monthly' => (bool) $employee->decimo_tercero_mensualizado,
            'decimo_cuarto_amount' => $decimoCuartoAmount,
            'decimo_cuarto_paid_monthly' => (bool) $employee->decimo_cuarto_mensualizado,
            'reserve_fund_amount' => $reserveFundAmount,
            'reserve_fund_paid_monthly' => (bool) $employee->fondos_reserva_mensualizado,
            'other_deductions_amount' => round($otherDeductions, 2),
            'net_salary' => $netSalary,
            'total_employer_cost' => $totalEmployerCost,
        ];
    }
}