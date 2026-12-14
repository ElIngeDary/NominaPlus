<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payroll_details', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payroll_id')->constrained('payrolls')->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained('employees')->restrictOnDelete();

            // Snapshots Inmutables de Identidad
            $table->string('snapshot_position_title', 100);
            $table->string('snapshot_department_name', 100);
            $table->string('snapshot_contract_type', 100);
            $table->decimal('snapshot_base_salary', 10, 2);

            // Ingresos Variables
            $table->decimal('overtime_50_hours', 5, 2)->default(0.00);
            $table->decimal('overtime_50_amount', 10, 2)->default(0.00);
            $table->decimal('overtime_100_hours', 5, 2)->default(0.00);
            $table->decimal('overtime_100_amount', 10, 2)->default(0.00);
            $table->decimal('bonuses_amount', 10, 2)->default(0.00);

            // Base Imponible e IESS
            $table->decimal('taxable_income', 10, 2);
            $table->decimal('iess_personal_rate_applied', 5, 4);
            $table->decimal('iess_personal_amount', 10, 2);
            $table->decimal('iess_employer_rate_applied', 5, 4);
            $table->decimal('iess_employer_amount', 10, 2);

            // Beneficios de Ley (Ecuador)
            $table->decimal('decimo_tercero_amount', 10, 2);
            $table->boolean('decimo_tercero_paid_monthly');
            $table->decimal('decimo_cuarto_amount', 10, 2);
            $table->boolean('decimo_cuarto_paid_monthly');
            $table->decimal('reserve_fund_amount', 10, 2);
            $table->boolean('reserve_fund_paid_monthly');

            // Deducciones y Totales Finales
            $table->decimal('other_deductions_amount', 10, 2)->default(0.00);
            $table->decimal('net_salary', 10, 2);
            $table->decimal('total_employer_cost', 10, 2);

            $table->timestamps();

            $table->unique(['payroll_id', 'employee_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payroll_details');
    }
};