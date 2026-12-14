<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\CompanySetting;
use App\Models\ContractType;
use App\Models\Employee;
use App\Models\Position;
use Carbon\Carbon;
use DateTimeInterface;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use OpenSpout\Reader\CSV\Reader as CsvReader;
use OpenSpout\Reader\XLSX\Reader as XlsxReader;
use Throwable;

final class EmployeeImportService
{
    /**
     * Importa empleados masivamente de forma atómica.
     *
     * @return array{imported_count: int, errors: array<int, array<string, mixed>>}
     */
    public function import(UploadedFile $file): array
    {
        $extension = strtolower($file->getClientOriginalExtension());
        $reader = $extension === 'csv' ? new CsvReader() : new XlsxReader();
        $reader->open($file->getRealPath());

        $sbu = (float) (CompanySetting::query()->value('sbu_amount') ?? 482.00);
        $positionsByTitle = Position::query()->pluck('id', 'title')->mapWithKeys(fn ($id, $t) => [mb_strtolower(trim($t)) => $id]);
        $contractsByCode = ContractType::query()->pluck('id', 'code')->mapWithKeys(fn ($id, $c) => [strtoupper(trim($c)) => $id]);

        $errors = [];
        $rowsToInsert = [];
        $seenCedulas = [];
        $seenEmails = [];
        $headers = [];

        foreach ($reader->getSheetIterator() as $sheet) {
            foreach ($sheet->getRowIterator() as $rowIndex => $row) {
                $cells = $row->toArray();

                if ($rowIndex === 1) {
                    $headers = array_map(
                        fn ($h) => mb_strtolower(trim(preg_replace('/^\xEF\xBB\xBF/', '', (string) $h))),
                        $cells
                    );
                    continue;
                }

                // Ignorar filas completamente vacías
                if (count(array_filter($cells, fn ($v) => $v !== null && $v !== '')) === 0) {
                    continue;
                }

                $raw = [];
                foreach ($headers as $idx => $key) {
                    if ($key !== '') {
                        $raw[$key] = $cells[$idx] ?? null;
                    }
                }

                $cedula = $this->cleanNumericString($raw['cedula'] ?? '');
                if (strlen($cedula) === 9 && ctype_digit($cedula)) {
                    $cedula = '0' . $cedula;
                }

                $phone = $this->cleanNumericString($raw['telefono'] ?? '');
                if (strlen($phone) === 9 && ctype_digit($phone)) {
                    $phone = '0' . $phone;
                }

                $email = mb_strtolower(trim((string) ($raw['email'] ?? '')));
                $positionTitle = mb_strtolower(trim((string) ($raw['cargo'] ?? '')));
                $contractCode = strtoupper(trim((string) ($raw['contrato'] ?? 'IND')));

                $positionId = $positionsByTitle[$positionTitle] ?? null;
                $contractTypeId = $contractsByCode[$contractCode] ?? null;

                if (! $positionId) {
                    $errors[] = ['row' => $rowIndex, 'field' => 'cargo', 'value' => $raw['cargo'] ?? null, 'message' => 'El cargo especificado no existe en el catálogo.'];
                }
                if (! $contractTypeId) {
                    $errors[] = ['row' => $rowIndex, 'field' => 'contrato', 'value' => $contractCode, 'message' => 'Código de contrato inválido (use IND, OBR, PAS).'];
                }
                if (in_array($cedula, $seenCedulas, true)) {
                    $errors[] = ['row' => $rowIndex, 'field' => 'cedula', 'value' => $cedula, 'message' => 'Cédula duplicada dentro del mismo archivo.'];
                }
                if (in_array($email, $seenEmails, true)) {
                    $errors[] = ['row' => $rowIndex, 'field' => 'email', 'value' => $email, 'message' => 'Correo duplicado dentro del mismo archivo.'];
                }

                $seenCedulas[] = $cedula;
                $seenEmails[] = $email;

                $birthDate = $this->parseDate($raw['fecha_nacimiento'] ?? null);
                $hireDate = $this->parseDate($raw['fecha_ingreso'] ?? null);

                $candidate = [
                    'position_id' => $positionId,
                    'contract_type_id' => $contractTypeId,
                    'cedula' => $cedula,
                    'first_name' => trim((string) ($raw['nombres'] ?? '')),
                    'last_name' => trim((string) ($raw['apellidos'] ?? '')),
                    'birth_date' => $birthDate,
                    'gender' => strtoupper(trim((string) ($raw['genero'] ?? 'M'))),
                    'email' => $email,
                    'phone' => $phone,
                    'address' => trim((string) ($raw['direccion'] ?? '')),
                    'bank_name' => ! empty($raw['banco']) ? trim((string) $raw['banco']) : null,
                    'bank_account_type' => ! empty($raw['tipo_cuenta']) ? mb_strtolower(trim((string) $raw['tipo_cuenta'])) : null,
                    'bank_account_number' => ! empty($raw['numero_cuenta']) ? $this->cleanNumericString($raw['numero_cuenta']) : null,
                    'base_salary' => (float) ($raw['salario_base'] ?? 0),
                    'hire_date' => $hireDate,
                    'status' => 'active',
                    'decimo_tercero_mensualizado' => $this->parseBool($raw['decimo_tercero_mensual'] ?? true),
                    'decimo_cuarto_mensualizado' => $this->parseBool($raw['decimo_cuarto_mensual'] ?? true),
                    'fondos_reserva_mensualizado' => $this->parseBool($raw['fondos_reserva_mensual'] ?? true),
                ];

                $validator = Validator::make($candidate, [
                    'cedula' => ['required', 'regex:/^\d{10}$/', 'unique:employees,cedula'],
                    'first_name' => ['required', 'string', 'min:2', 'max:100'],
                    'last_name' => ['required', 'string', 'min:2', 'max:100'],
                    'birth_date' => ['required', 'date', 'before:-18 years'],
                    'gender' => ['required', 'in:M,F,O'],
                    'email' => ['required', 'email', 'unique:employees,email'],
                    'phone' => ['required', 'string', 'min:7'],
                    'address' => ['required', 'string', 'max:255'],
                    'base_salary' => ['required', 'numeric', "min:{$sbu}"],
                    'hire_date' => ['required', 'date'],
                ]);

                if ($validator->fails()) {
                    foreach ($validator->errors()->messages() as $field => $messages) {
                        $errors[] = [
                            'row' => $rowIndex,
                            'field' => $field,
                            'value' => $candidate[$field] ?? null,
                            'message' => $messages[0],
                        ];
                    }
                } elseif ($positionId && $contractTypeId) {
                    $rowsToInsert[] = $candidate;
                }
            }
            break; // Solo leemos la primera hoja del Excel
        }

        $reader->close();

        if (! empty($errors)) {
            return ['imported_count' => 0, 'errors' => $errors];
        }

        DB::transaction(function () use ($rowsToInsert): void {
            foreach ($rowsToInsert as $data) {
                Employee::query()->create($data);
            }
        });

        return [
            'imported_count' => count($rowsToInsert),
            'errors' => [],
        ];
    }

    private function cleanNumericString(mixed $value): string
    {
        if (is_int($value) || is_float($value)) {
            return number_format((float) $value, 0, '', '');
        }

        return trim((string) $value);
    }

    private function parseDate(mixed $value): ?string
    {
        if ($value instanceof DateTimeInterface) {
            return $value->format('Y-m-d');
        }
        if (empty($value)) {
            return null;
        }
        try {
            return Carbon::parse((string) $value)->format('Y-m-d');
        } catch (Throwable) {
            return null;
        }
    }

    private function parseBool(mixed $value): bool
    {
        if (is_bool($value)) {
            return $value;
        }
        $normalized = mb_strtolower(trim((string) $value));

        return in_array($normalized, ['1', 'true', 'si', 'sí', 'yes'], true);
    }
}