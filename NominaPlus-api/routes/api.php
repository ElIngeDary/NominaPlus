<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\AdminUserController;
use App\Http\Controllers\Api\V1\CatalogController;
use App\Http\Controllers\Api\V1\EmployeeController;
use App\Http\Controllers\Api\V1\PayrollController;
use App\Http\Controllers\Api\V1\CompanySettingController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    // Autenticación Pública
    Route::post('/auth/login', [AuthController::class, 'login']);

    // Rutas Protegidas con Token Sanctum
    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::post('/employees/import', [EmployeeController::class, 'import'])
            ->middleware('role:admin,hr_manager');
        
        Route::get('/payroll-details/{payrollDetail}/pdf', [PayrollController::class, 'downloadPdf']);

        // Catálogos y Parámetros Sectoriales
        Route::get('/catalogs', [CatalogController::class, 'index']);
        Route::put('/settings', [CatalogController::class, 'updateSettings'])
            ->middleware('role:admin,finance_auditor');

        // Gestión de Empleados (Admin y Talento Humano)
        Route::apiResource('employees', EmployeeController::class)
            ->middleware('role:admin,hr_manager');

        //Gestión exclusiva de Usuarios del Sistema (Solo Admin)
        Route::prefix('admin')->middleware('role:admin')->group(function (): void {
            Route::get('/users', [AdminUserController::class, 'index']);
            Route::post('/users', [AdminUserController::class, 'store']);
            Route::put('/users/{user}', [AdminUserController::class, 'update']);
            Route::delete('/users/{user}', [AdminUserController::class, 'destroy']);
        });

        // Flujo de Nómina (Segregación de Funciones)
        Route::get('/payrolls', [PayrollController::class, 'index'])
            ->middleware('role:admin,hr_manager,finance_auditor');
        Route::get('/payrolls/{payroll}', [PayrollController::class, 'show'])
            ->middleware('role:admin,hr_manager,finance_auditor');

        Route::post('/payrolls/generate', [PayrollController::class, 'generateDraft'])
            ->middleware('role:admin,hr_manager');

        Route::post('/payrolls/{payroll}/approve', [PayrollController::class, 'approve'])
            ->middleware('role:admin,finance_auditor');
        Route::post('/payrolls/{payroll}/reject', [PayrollController::class, 'reject'])
            ->middleware('role:admin,finance_auditor');

        // Configuración de Compañia
        Route::get('/company-settings', [CompanySettingController::class, 'show']);
        Route::put('/company-settings', [CompanySettingController::class, 'update'])
            ->middleware('role:admin,hr_manager');

        // Creación de nuevos Cargos/Puestos
        Route::post('/positions', [CatalogController::class, 'storePosition'])
            ->middleware('role:admin,hr_manager');

        // Portal Autoservicio del Trabajador (ESS)
        Route::get('/my-payslips', [PayrollController::class, 'myPayslips'])
            ->middleware('role:employee');
    });
});