<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

final class Employee extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'user_id',
        'position_id',
        'contract_type_id',
        'employee_code',
        'cedula',
        'first_name',
        'last_name',
        'birth_date',
        'gender',
        'email',
        'phone',
        'address',
        'bank_name',
        'bank_account_type',
        'bank_account_number',
        'base_salary',
        'hire_date',
        'termination_date',
        'status',
        'decimo_tercero_mensualizado',
        'decimo_cuarto_mensualizado',
        'fondos_reserva_mensualizado',
    ];

    protected $appends = [
        'full_name',
        'age',
    ];

    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
            'hire_date' => 'date',
            'termination_date' => 'date',
            'base_salary' => 'decimal:2',
            'decimo_tercero_mensualizado' => 'boolean',
            'decimo_cuarto_mensualizado' => 'boolean',
            'fondos_reserva_mensualizado' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Employee $employee): void {
            if (empty($employee->employee_code)) {
                $nextId = (int) (self::withTrashed()->max('id') ?? 0) + 1;
                $employee->employee_code = 'EMP-' . str_pad((string) $nextId, 4, '0', STR_PAD_LEFT);
            }
        });
    }

    protected function fullName(): Attribute
    {
        return Attribute::make(
            get: fn (): string => "{$this->first_name} {$this->last_name}",
        );
    }

    protected function age(): Attribute
    {
        return Attribute::make(
            get: fn (): ?int => $this->birth_date?->age,
        );
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', 'active');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function position(): BelongsTo
    {
        return $this->belongsTo(Position::class);
    }

    public function contractType(): BelongsTo
    {
        return $this->belongsTo(ContractType::class);
    }

    public function payrollDetails(): HasMany
    {
        return $this->hasMany(PayrollDetail::class);
    }
}