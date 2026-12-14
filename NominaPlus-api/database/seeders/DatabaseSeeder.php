<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\CompanySetting;
use App\Models\ContractType;
use App\Models\Department;
use App\Models\Employee;
use App\Models\Position;
use App\Models\User;
use Illuminate\Database\Seeder;

final class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Configuración Global (Enfoque inicial: Construcción y Ferretería - Costa)
        CompanySetting::query()->firstOrCreate(
            ['ruc' => '0991234567001'],
            [
                'company_name' => 'Constructora & Ferretería del Pacífico S.A.',
                'sector_name' => 'Construcción y Ferretería',
                'region' => 'costa',
                'sbu_amount' => 482.00,
                'iess_personal_rate' => 0.0945,
                'iess_employer_rate' => 0.1115,
                'reserve_fund_rate' => 0.0833,
                'overtime_50_multiplier' => 1.50,
                'overtime_100_multiplier' => 2.00,
            ]
        );

        // 2. Usuarios con los 4 Roles del Sistema
        User::query()->firstOrCreate(
            ['email' => 'DaryAdmin@nominaplus.ec'],
            ['name' => 'Administrador General', 'password' => 'DaritoAdmin1234!', 'role' => 'admin']
        );

        User::query()->firstOrCreate(
            ['email' => 'rrhh@nominaplus.ec'],
            ['name' => 'Jefa de Talento Humano', 'password' => 'Password123!', 'role' => 'hr_manager']
        );

        User::query()->firstOrCreate(
            ['email' => 'finanzas@nominaplus.ec'],
            ['name' => 'Auditor de Finanzas', 'password' => 'Password123!', 'role' => 'finance_auditor']
        );

        $empUser = User::query()->firstOrCreate(
            ['email' => 'carlos.mendoza@nominaplus.ec'],
            ['name' => 'Carlos Mendoza', 'password' => 'Password123!', 'role' => 'employee']
        );

        // 3. Tipos de Contrato Paramétricos
        $indefinido = ContractType::query()->firstOrCreate(
            ['code' => 'IND'],
            ['name' => 'Contrato Indefinido', 'applies_iess' => true, 'applies_benefits' => true]
        );

        $obraCierta = ContractType::query()->firstOrCreate(
            ['code' => 'OBR'],
            ['name' => 'Por Obra Cierta', 'applies_iess' => true, 'applies_benefits' => true]
        );

        ContractType::query()->firstOrCreate(
            ['code' => 'PAS'],
            ['name' => 'Pasantía Estudiantil', 'applies_iess' => false, 'applies_benefits' => false]
        );

        // 4. Departamentos y Cargos
        $obras = Department::query()->firstOrCreate(['code' => 'OBR'], ['name' => 'Obras Civiles y Construcción']);
        $logistica = Department::query()->firstOrCreate(['code' => 'LOG'], ['name' => 'Logística y Despacho']);
        $adminDept = Department::query()->firstOrCreate(['code' => 'ADM'], ['name' => 'Administración y Ventas']);

        $maestro = Position::query()->firstOrCreate(
            ['department_id' => $obras->id, 'title' => 'Maestro Mayor de Obra'],
            ['min_salary' => 750.00]
        );

        $chofer = Position::query()->firstOrCreate(
            ['department_id' => $logistica->id, 'title' => 'Chofer de Volqueta / Pesado'],
            ['min_salary' => 620.00]
        );

        $asesor = Position::query()->firstOrCreate(
            ['department_id' => $adminDept->id, 'title' => 'Asesor Comercial Ferretero'],
            ['min_salary' => 520.00]
        );

        // 5. Empleados Iniciales de Prueba
        Employee::query()->firstOrCreate(
            ['cedula' => '0918273645'],
            [
                'user_id' => $empUser->id,
                'position_id' => $maestro->id,
                'contract_type_id' => $indefinido->id,
                'first_name' => 'Carlos Alberto',
                'last_name' => 'Mendoza Vera',
                'birth_date' => '1988-05-14',
                'gender' => 'M',
                'email' => 'carlos.mendoza@nominaplus.ec',
                'phone' => '0991234567',
                'address' => 'Av. Francisco de Orellana, Guayaquil',
                'bank_name' => 'Banco Pichincha',
                'bank_account_type' => 'ahorros',
                'bank_account_number' => '2204589123',
                'base_salary' => 950.00,
                'hire_date' => '2023-03-01', // > 13 meses (genera Fondos de Reserva)
                'status' => 'active',
                'decimo_tercero_mensualizado' => true,
                'decimo_cuarto_mensualizado' => true,
                'fondos_reserva_mensualizado' => true,
            ]
        );

        Employee::query()->firstOrCreate(
            ['cedula' => '0923456781'],
            [
                'position_id' => $chofer->id,
                'contract_type_id' => $obraCierta->id,
                'first_name' => 'Luis Fernando',
                'last_name' => 'Zambrano Ortiz',
                'birth_date' => '1992-11-02',
                'gender' => 'M',
                'email' => 'luis.zambrano@nominaplus.ec',
                'phone' => '0987654321',
                'address' => 'Cdla. Alborada 9na Etapa, Guayaquil',
                'bank_name' => 'Banco Guayaquil',
                'bank_account_type' => 'ahorros',
                'bank_account_number' => '0048192837',
                'base_salary' => 680.00,
                'hire_date' => '2026-06-15', // < 13 meses (aún no genera Fondos de Reserva)
                'status' => 'active',
                'decimo_tercero_mensualizado' => false, // Acumulado
                'decimo_cuarto_mensualizado' => true,
                'fondos_reserva_mensualizado' => true,
            ]
        );
    }
}