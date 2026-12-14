<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\CompanySetting;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class StoreEmployeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $sbu = (float) (CompanySetting::query()->value('sbu_amount') ?? 482.00);

        return [
            'position_id' => ['required', 'integer', 'exists:positions,id'],
            'contract_type_id' => ['required', 'integer', 'exists:contract_types,id'],
            'cedula' => ['required', 'string', 'size:10', 'regex:/^\d{10}$/', 'unique:employees,cedula'],
            'first_name' => ['required', 'string', 'min:2', 'max:100'],
            'last_name' => ['required', 'string', 'min:2', 'max:100'],
            'birth_date' => ['required', 'date', 'before:-18 years'],
            'gender' => ['required', Rule::in(['M', 'F', 'O'])],
            'email' => ['required', 'email', 'max:150', 'unique:employees,email'],
            'phone' => ['required', 'string', 'min:7', 'max:20'],
            'address' => ['required', 'string', 'max:255'],
            'bank_name' => ['nullable', 'string', 'max:100'],
            'bank_account_type' => ['nullable', Rule::in(['ahorros', 'corriente'])],
            'bank_account_number' => ['nullable', 'string', 'max:30'],
            'base_salary' => ['required', 'numeric', "min:{$sbu}"],
            'hire_date' => ['required', 'date'],
            'termination_date' => ['nullable', 'date', 'after_or_equal:hire_date'],
            'status' => ['sometimes', Rule::in(['active', 'inactive'])],
            'decimo_tercero_mensualizado' => ['sometimes', 'boolean'],
            'decimo_cuarto_mensualizado' => ['sometimes', 'boolean'],
            'fondos_reserva_mensualizado' => ['sometimes', 'boolean'],
        ];
    }
}