<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\CompanySetting;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class UpdateEmployeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $employeeId = $this->route('employee')?->id ?? $this->route('employee');
        $sbu = (float) (CompanySetting::query()->value('sbu_amount') ?? 482.00);

        return [
            'position_id' => ['sometimes', 'integer', 'exists:positions,id'],
            'contract_type_id' => ['sometimes', 'integer', 'exists:contract_types,id'],
            'cedula' => ['sometimes', 'string', 'size:10', 'regex:/^\d{10}$/', Rule::unique('employees', 'cedula')->ignore($employeeId)],
            'first_name' => ['sometimes', 'string', 'min:2', 'max:100'],
            'last_name' => ['sometimes', 'string', 'min:2', 'max:100'],
            'birth_date' => ['sometimes', 'date', 'before:-18 years'],
            'gender' => ['sometimes', Rule::in(['M', 'F', 'O'])],
            'email' => ['sometimes', 'email', 'max:150', Rule::unique('employees', 'email')->ignore($employeeId)],
            'phone' => ['sometimes', 'string', 'min:7', 'max:20'],
            'address' => ['sometimes', 'string', 'max:255'],
            'bank_name' => ['sometimes', 'string', 'max:100'],
            'bank_account_type' => ['sometimes', Rule::in(['ahorros', 'corriente'])],
            'bank_account_number' => ['sometimes', 'string', 'max:30'],
            'base_salary' => ['sometimes', 'numeric', "min:{$sbu}"],
            'hire_date' => ['sometimes', 'date'],
            'termination_date' => ['sometimes', 'date'],
            'status' => ['sometimes', Rule::in(['active', 'inactive'])],
            'decimo_tercero_mensualizado' => ['sometimes', 'boolean'],
            'decimo_cuarto_mensualizado' => ['sometimes', 'boolean'],
            'fondos_reserva_mensualizado' => ['sometimes', 'boolean'],
        ];
    }
}