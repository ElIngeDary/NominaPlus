<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEmployeeRequest;
use App\Http\Requests\UpdateEmployeeRequest;
use App\Http\Resources\EmployeeResource;
use App\Models\Employee;
use App\Services\EmployeeImportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class EmployeeController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Employee::query()
            ->with(['position.department', 'contractType'])
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->when($request->filled('department_id'), fn ($q) => $q->whereHas('position', fn ($pq) => $pq->where('department_id', $request->integer('department_id'))))
            ->when($request->filled('search'), function ($q) use ($request): void {
                $term = '%' . $request->string('search')->trim() . '%';
                $q->where(fn ($sub) => $sub
                    ->where('first_name', 'like', $term)
                    ->orWhere('last_name', 'like', $term)
                    ->orWhere('cedula', 'like', $term)
                    ->orWhere('employee_code', 'like', $term));
            })
            ->orderBy('last_name');

        return EmployeeResource::collection($query->paginate($request->integer('per_page', 15)));
    }

    public function store(StoreEmployeeRequest $request): JsonResponse
    {
        $employee = Employee::query()->create($request->validated());
        $employee->load(['position.department', 'contractType']);

        return (new EmployeeResource($employee))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Employee $employee): EmployeeResource
    {
        $employee->load(['position.department', 'contractType']);

        return new EmployeeResource($employee);
    }

    public function update(UpdateEmployeeRequest $request, Employee $employee): EmployeeResource
    {

        $validated = $request->validated();
        if (($validated['status'] ?? null) === 'inactive' && $employee->status === 'active') {
            $validated['termination_date'] = $validated['termination_date'] ?? now()->toDateString();
        } elseif (($validated['status'] ?? null) === 'active') {
            $validated['termination_date'] = null;
        }
        
        $employee->update($validated);

        if ($employee->user_id && (isset($validated['first_name']) || isset($validated['last_name']))) {
            $employee->user()->update(['name' => trim("{$employee->first_name} {$employee->last_name}")]);
        }
        
        $employee->load(['position.department', 'contractType']);

        return new EmployeeResource($employee);
    }

    public function destroy(Employee $employee): JsonResponse
    {
        $employee->update([
            'status' => 'inactive',
            'termination_date' => $employee->termination_date ?? now()->toDateString(),
        ]);
        $employee->delete();

        return response()->json([
            'message' => "Empleado {$employee->employee_code} desactivado y archivado correctamente.",
        ]);
    }

    public function import(Request $request, EmployeeImportService $importer): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'extensions:xlsx,csv', 'max:5120'],
        ]);

        $result = $importer->import($request->file('file'));

        if (! empty($result['errors'])) {
            return response()->json([
                'message' => 'Se encontraron errores de validación en el archivo. No se importó ningún registro.',
                'errors' => $result['errors'],
            ], 422);
        }

        return response()->json([
            'message' => "Importación masiva completada: {$result['imported_count']} empleados creados.",
            'imported_count' => $result['imported_count'],
        ], 201);
    }
}