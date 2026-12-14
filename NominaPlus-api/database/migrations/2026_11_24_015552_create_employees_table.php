<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employees', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->unique()->constrained('users')->nullOnDelete();
            $table->foreignId('position_id')->constrained('positions')->restrictOnDelete();
            $table->foreignId('contract_type_id')->constrained('contract_types')->restrictOnDelete();

            $table->string('employee_code', 20)->unique();
            $table->string('cedula', 10)->unique();
            $table->string('first_name', 100);
            $table->string('last_name', 100);
            $table->date('birth_date');
            $table->enum('gender', ['M', 'F', 'O']);
            $table->string('email', 150)->unique();
            $table->string('phone', 20);
            $table->string('address', 255);

            // Datos Bancarios para Transferencia
            $table->string('bank_name', 100)->nullable();
            $table->enum('bank_account_type', ['ahorros', 'corriente'])->nullable();
            $table->string('bank_account_number', 30)->nullable();

            // Condiciones Salariales y Laborales
            $table->decimal('base_salary', 10, 2);
            $table->date('hire_date');
            $table->date('termination_date')->nullable();
            $table->enum('status', ['active', 'inactive'])->default('active');

            // Preferencias de Beneficios Sociales (Ecuador)
            $table->boolean('decimo_tercero_mensualizado')->default(true);
            $table->boolean('decimo_cuarto_mensualizado')->default(true);
            $table->boolean('fondos_reserva_mensualizado')->default(true);

            $table->softDeletes();
            $table->timestamps();

            $table->index(['status', 'last_name']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('employees');
    }
};