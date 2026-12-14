<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Payroll;
use App\Models\PayrollDetail;
use App\Services\PayrollGeneratorService;
use DomainException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\CompanySetting;
use Barryvdh\DomPDF\Facade\Pdf;
use Symfony\Component\HttpFoundation\Response;

final class PayrollController extends Controller
{
    public function index(): JsonResponse
    {
        $payrolls = Payroll::query()
            ->with(['generator:id,name', 'approver:id,name'])
            ->withCount('details')
            ->withSum('details', 'net_salary')
            ->withSum('details', 'total_employer_cost')
            ->orderByDesc('year')
            ->orderByDesc('month')
            ->get();

        return response()->json(['data' => $payrolls]);
    }

    public function show(Payroll $payroll): JsonResponse
    {
        $payroll->load(['details.employee', 'generator:id,name', 'approver:id,name']);

        return response()->json(['data' => $payroll]);
    }

    public function generateDraft(Request $request, PayrollGeneratorService $generator): JsonResponse
    {
        $validated = $request->validate([
            'year' => ['required', 'integer', 'min:2020', 'max:2100'],
            'month' => ['required', 'integer', 'min:1', 'max:12'],
            'novelties' => ['sometimes', 'array'],
            'novelties.*.overtime_50_hours' => ['sometimes', 'numeric', 'min:0'],
            'novelties.*.overtime_100_hours' => ['sometimes', 'numeric', 'min:0'],
            'novelties.*.bonuses_amount' => ['sometimes', 'numeric', 'min:0'],
            'novelties.*.other_deductions_amount' => ['sometimes', 'numeric', 'min:0'],
        ]);

        try {
            $payroll = $generator->generateMonthlyDraft(
                (int) $validated['year'],
                (int) $validated['month'],
                $request->user()->id,
                $validated['novelties'] ?? []
            );

            return response()->json([
                'message' => 'Borrador de nómina generado correctamente.',
                'data' => $payroll,
            ], 201);
        } catch (DomainException $e) {
            return response()->json(['message' => $e->getMessage()], 409);
        }
    }

    public function approve(Request $request, Payroll $payroll): JsonResponse
    {
        if ($payroll->status !== 'draft') {
            return response()->json([
                'message' => "Solo se pueden aprobar nóminas en estado 'draft'. Estado actual: {$payroll->status}.",
            ], 409);
        }

        $payroll->update([
            'status' => 'approved',
            'rejection_reason' => null,
            'approved_by' => $request->user()->id,
            'approved_at' => now(),
        ]);

        return response()->json([
            'message' => "Nómina {$payroll->year}-{$payroll->month} aprobada y bloqueada permanentemente.",
            'data' => $payroll->fresh(['approver:id,name']),
        ]);
    }

    public function reject(Request $request, Payroll $payroll): JsonResponse
    {
        $validated = $request->validate([
            'rejection_reason' => ['required', 'string', 'min:5', 'max:500'],
        ]);

        if ($payroll->status !== 'draft') {
            return response()->json([
                'message' => 'Solo se pueden observar nóminas en borrador.',
            ], 409);
        }

        $payroll->update([
            'rejection_reason' => $validated['rejection_reason'],
        ]);

        return response()->json([
            'message' => 'Observación registrada para revisión de Talento Humano.',
            'data' => $payroll,
        ]);
    }

    public function myPayslips(Request $request): JsonResponse
    {
        $employee = $request->user()->employee;

        if (! $employee) {
            return response()->json([
                'message' => 'Tu usuario no tiene una ficha de empleado vinculada.',
            ], 404);
        }

        $payslips = PayrollDetail::query()
            ->where('employee_id', $employee->id)
            ->whereHas('payroll', fn ($q) => $q->whereIn('status', ['approved', 'paid']))
            ->with('payroll:id,year,month,status,approved_at')
            ->orderByDesc('id')
            ->get();

        return response()->json(['data' => $payslips]);
    }

    public function downloadPdf(Request $request, PayrollDetail $payrollDetail): Response
    {
        $payrollDetail->load(['payroll', 'employee']);
        $user = $request->user();

        //Seguridad: Si es empleado, solo puede descargar sus propios roles aprobados

        if($user->role === 'employee') {
            if ($user->employee?->id !== $payrollDetail->employee_id) {
                abort(403, 'No tienes autorización para descargar el rol de otro trabajador');
            }
            if (! in_array($payrollDetail->payroll->status, ['approved', 'paid'], true)) {
                abort(403, 'Este rol de pagos aún se encuentra en borrador y no está disponible.');
            }
        }

        $settings = CompanySetting::query()->firstOrFail();

        $pdf = Pdf::loadView('pdf.payslip', [
            'detail' => $payrollDetail,
            'settings' => $settings,
        ])->setPaper('a4', 'portrait');

        $filename = sprintf(
            'Rol_Pagos_%s_%d_%02d.pdf',
            $payrollDetail->employee->employee_code,
            $payrollDetail->payroll->year,
            $payrollDetail->payroll->month
        );

        return $pdf->download($filename);
    }
}