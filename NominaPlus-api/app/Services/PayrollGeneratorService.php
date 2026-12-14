<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\CompanySetting;
use App\Models\Employee;
use App\Models\Payroll;
use Carbon\Carbon;
use DomainException;
use Illuminate\Support\Facades\DB;

final class PayrollGeneratorService
{
    public function __construct(
        private readonly PayrollCalculatorService $calculator
    ) {}

    /**
     * Genera o recalcula una nómina mensual en estado borrador (draft).
     *
     * @param  array<int, array<string, float|int>>  $noveltiesByEmployeeId  Indexado por employee_id
     */
    public function generateMonthlyDraft(
        int $year,
        int $month,
        int $generatedByUserId,
        array $noveltiesByEmployeeId = []
    ): Payroll {
        return DB::transaction(function () use ($year, $month, $generatedByUserId, $noveltiesByEmployeeId): Payroll {
            $settings = CompanySetting::query()->firstOrFail();

            $payroll = Payroll::query()->firstOrCreate(
                ['year' => $year, 'month' => $month],
                ['status' => 'draft', 'generated_by' => $generatedByUserId]
            );

            if (! $payroll->isEditable()) {
                throw new DomainException(
                    "La nómina {$year}-{$month} se encuentra en estado '{$payroll->status}' y es inmutable."
                );
            }

            $periodEndDate = Carbon::createFromDate($year, $month, 1)->endOfMonth();

            $activeEmployees = Employee::query()
                ->active()
                ->with(['position.department', 'contractType'])
                ->get();

            foreach ($activeEmployees as $employee) {
                $novelties = $noveltiesByEmployeeId[$employee->id] ?? [];
                $calculated = $this->calculator->calculateForEmployee(
                    $employee,
                    $settings,
                    $periodEndDate,
                    $novelties
                );

                $payroll->details()->updateOrCreate(
                    ['employee_id' => $employee->id],
                    $calculated
                );
            }

            return $payroll->load('details.employee');
        });
    }
}