<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

final class ContractType extends Model
{
    protected $fillable = [
        'name',
        'code',
        'applies_iess',
        'applies_benefits',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'applies_iess' => 'boolean',
            'applies_benefits' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function employees(): HasMany
    {
        return $this->hasMany(Employee::class);
    }
}