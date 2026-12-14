<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('company_settings', function (Blueprint $table) {
            $table->id();
            $table->string('company_name', 150);
            $table->string('ruc', 13);
            $table->string('sector_name', 100)->default('General');
            $table->enum('region', ['costa', 'sierra'])->default('costa');
            $table->decimal('sbu_amount', 10, 2)->default(460.00);
            $table->decimal('iess_personal_rate', 5, 4)->default(0.0945);
            $table->decimal('iess_employer_rate', 5, 4)->default(0.1115);
            $table->decimal('reserve_fund_rate', 5, 4)->default(0.0833);
            $table->decimal('overtime_50_multiplier', 4, 2)->default(1.50);
            $table->decimal('overtime_100_multiplier', 4, 2)->default(2.00);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('company_settings');
    }
};