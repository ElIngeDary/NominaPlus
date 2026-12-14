<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

final class CompanySetting extends Model
{
    protected $fillable = [
        'company_name',
        'ruc',
        'sector_name',
        'region',
        'sbu_amount',
        'iess_personal_rate',
        'iess_employer_rate',
        'reserve_fund_rate',
        'overtime_50_multiplier',
        'overtime_100_multiplier',
    ];

    protected function casts(): array
    {
        return [
            'sbu_amount' => 'decimal:2',
            'iess_personal_rate' => 'decimal:4',
            'iess_employer_rate' => 'decimal:4',
            'reserve_fund_rate' => 'decimal:4',
            'overtime_50_multiplier' => 'decimal:2',
            'overtime_100_multiplier' => 'decimal:2',
        ];
    }
}