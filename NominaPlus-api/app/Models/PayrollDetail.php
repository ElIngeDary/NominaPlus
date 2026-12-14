<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

final class PayrollDetail extends Model
{
    protected $fillable = [
        'payroll_id',
        'employee_id',
        'snapshot_position_title',
        'snapshot_department_name',
        'snapshot_contract_type',
        'snapshot_base_salary',
        'overtime_50_hours',
        'overtime_50_amount',
        'overtime_100_hours',
        'overtime_100_amount',
        'bonuses_amount',
        'taxable_income',
        'iess_personal_rate_applied',
        'iess_personal_amount',
        'iess_employer_rate_applied',
        'iess_employer_amount',
        'decimo_tercero_amount',
        'decimo_tercero_paid_monthly',
        'decimo_cuarto_amount',
        'decimo_cuarto_paid_monthly',
        'reserve_fund_amount',
        'reserve_fund_paid_monthly',
        'other_deductions_amount',
        'net_salary',
        'total_employer_cost',
    ];

    protected function casts(): array
    {
        return [
            'snapshot_base_salary' => 'decimal:2',
            'overtime_50_hours' => 'decimal:2',
            'overtime_50_amount' => 'decimal:2',
            'overtime_100_hours' => 'decimal:2',
            'overtime_100_amount' => 'decimal:2',
            'bonuses_amount' => 'decimal:2',
            'taxable_income' => 'decimal:2',
            'iess_personal_rate_applied' => 'decimal:4',
            'iess_personal_amount' => 'decimal:2',
            'iess_employer_rate_applied' => 'decimal:4',
            'iess_employer_amount' => 'decimal:2',
            'decimo_tercero_amount' => 'decimal:2',
            'decimo_tercero_paid_monthly' => 'boolean',
            'decimo_cuarto_amount' => 'decimal:2',
            'decimo_cuarto_paid_monthly' => 'boolean',
            'reserve_fund_amount' => 'decimal:2',
            'reserve_fund_paid_monthly' => 'boolean',
            'other_deductions_amount' => 'decimal:2',
            'net_salary' => 'decimal:2',
            'total_employer_cost' => 'decimal:2',
        ];
    }

    public function payroll(): BelongsTo
    {
        return $this->belongsTo(Payroll::class);
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }
}