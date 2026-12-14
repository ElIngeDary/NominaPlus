<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Rol de Pagos - {{ $detail->employee->employee_code }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #1f2937; margin: 0; padding: 20px; }
        .header { border-bottom: 2px solid #1e3a8a; padding-bottom: 10px; margin-bottom: 15px; }
        .header h1 { margin: 0; font-size: 16px; color: #1e3a8a; text-transform: uppercase; }
        .header p { margin: 2px 0; font-size: 10px; color: #4b5563; }
        .badge { display: inline-block; background: #dcfce7; color: #166534; padding: 2px 8px; border-radius: 4px; font-weight: bold; font-size: 9px; text-transform: uppercase; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
        th, td { border: 1px solid #d1d5db; padding: 6px 8px; text-align: left; }
        th { background-color: #f3f4f6; font-weight: bold; color: #111827; }
        .text-right { text-align: right; }
        .section-title { background-color: #1e3a8a; color: #ffffff; font-weight: bold; padding: 5px 8px; font-size: 11px; margin-top: 10px; }
        .total-row { background-color: #eff6ff; font-weight: bold; font-size: 12px; }
        .footer { margin-top: 40px; width: 100%; }
        .signature-box { width: 45%; display: inline-block; text-align: center; border-top: 1px solid #374151; padding-top: 5px; font-size: 10px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $settings->company_name }}</h1>
        <p><strong>RUC:</strong> {{ $settings->ruc }} | <strong>Sector:</strong> {{ $settings->sector_name }} | <strong>Región:</strong> {{ strtoupper($settings->region) }}</p>
        <p><strong>COMPROBANTE INDIVIDUAL DE PAGO DE HABERES</strong> — Período: <strong>{{ str_pad((string)$detail->payroll->month, 2, '0', STR_PAD_LEFT) }}/{{ $detail->payroll->year }}</strong> <span class="badge">{{ $detail->payroll->status }}</span></p>
    </div>

    <table>
        <tr>
            <th>Código:</th><td>{{ $detail->employee->employee_code }}</td>
            <th>Cédula:</th><td>{{ $detail->employee->cedula }}</td>
        </tr>
        <tr>
            <th>Trabajador:</th><td>{{ $detail->employee->full_name }}</td>
            <th>Tipo Contrato:</th><td>{{ $detail->snapshot_contract_type }}</td>
        </tr>
        <tr>
            <th>Departamento:</th><td>{{ $detail->snapshot_department_name }}</td>
            <th>Cargo:</th><td>{{ $detail->snapshot_position_title }}</td>
        </tr>
        <tr>
            <th>Cuenta Bancaria:</th>
            <td colspan="3">
                {{ $detail->employee->bank_name ?? 'No registrada' }}
                @if($detail->employee->bank_account_number)
                    ({{ ucfirst($detail->employee->bank_account_type) }} - Nro. {{ $detail->employee->bank_account_number }})
                @endif
            </td>
        </tr>
    </table>

    <div class="section-title">DETALLE DE INGRESOS Y DESCUENTOS</div>
    <table>
        <thead>
            <tr>
                <th>Concepto</th>
                <th class="text-right">Detalle / Tasa</th>
                <th class="text-right">Ingresos (USD)</th>
                <th class="text-right">Descuentos (USD)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Sueldo Base Nominal</td>
                <td class="text-right">30 días</td>
                <td class="text-right">${{ number_format((float)$detail->snapshot_base_salary, 2) }}</td>
                <td class="text-right">-</td>
            </tr>
            @if((float)$detail->overtime_50_amount > 0)
            <tr>
                <td>Horas Suplementarias (50%)</td>
                <td class="text-right">{{ $detail->overtime_50_hours }} hrs</td>
                <td class="text-right">${{ number_format((float)$detail->overtime_50_amount, 2) }}</td>
                <td class="text-right">-</td>
            </tr>
            @endif
            @if((float)$detail->overtime_100_amount > 0)
            <tr>
                <td>Horas Extraordinarias (100%)</td>
                <td class="text-right">{{ $detail->overtime_100_hours }} hrs</td>
                <td class="text-right">${{ number_format((float)$detail->overtime_100_amount, 2) }}</td>
                <td class="text-right">-</td>
            </tr>
            @endif
            @if((float)$detail->bonuses_amount > 0)
            <tr>
                <td>Bonificaciones / Comisiones Imponibles</td>
                <td class="text-right">-</td>
                <td class="text-right">${{ number_format((float)$detail->bonuses_amount, 2) }}</td>
                <td class="text-right">-</td>
            </tr>
            @endif
            @if($detail->decimo_tercero_paid_monthly && (float)$detail->decimo_tercero_amount > 0)
            <tr>
                <td>Décimo Tercer Sueldo (Mensualizado)</td>
                <td class="text-right">1/12 gravado</td>
                <td class="text-right">${{ number_format((float)$detail->decimo_tercero_amount, 2) }}</td>
                <td class="text-right">-</td>
            </tr>
            @endif
            @if($detail->decimo_cuarto_paid_monthly && (float)$detail->decimo_cuarto_amount > 0)
            <tr>
                <td>Décimo Cuarto Sueldo (Mensualizado)</td>
                <td class="text-right">1/12 SBU</td>
                <td class="text-right">${{ number_format((float)$detail->decimo_cuarto_amount, 2) }}</td>
                <td class="text-right">-</td>
            </tr>
            @endif
            @if($detail->reserve_fund_paid_monthly && (float)$detail->reserve_fund_amount > 0)
            <tr>
                <td>Fondos de Reserva (Mensualizado)</td>
                <td class="text-right">8.33%</td>
                <td class="text-right">${{ number_format((float)$detail->reserve_fund_amount, 2) }}</td>
                <td class="text-right">-</td>
            </tr>
            @endif
            <tr>
                <td>Aporte Personal IESS</td>
                <td class="text-right">{{ number_format((float)$detail->iess_personal_rate_applied * 100, 2) }}%</td>
                <td class="text-right">-</td>
                <td class="text-right">${{ number_format((float)$detail->iess_personal_amount, 2) }}</td>
            </tr>
            @if((float)$detail->other_deductions_amount > 0)
            <tr>
                <td>Otros Descuentos / Anticipos</td>
                <td class="text-right">-</td>
                <td class="text-right">-</td>
                <td class="text-right">${{ number_format((float)$detail->other_deductions_amount, 2) }}</td>
            </tr>
            @endif
            <tr class="total-row">
                <td colspan="2">LÍQUIDO A RECIBIR (TRANSFERENCIA)</td>
                <td colspan="2" class="text-right">${{ number_format((float)$detail->net_salary, 2) }}</td>
            </tr>
        </tbody>
    </table>

    <p style="font-size: 9px; color: #6b7280;">
        * Nota Informativa (Provisiones Acumuladas / Aporte Patronal): Aporte Patronal IESS: ${{ number_format((float)$detail->iess_employer_amount, 2) }}
        @if(!$detail->decimo_tercero_paid_monthly) | Décimo 3ro Acumulado: ${{ number_format((float)$detail->decimo_tercero_amount, 2) }} @endif
        @if(!$detail->decimo_cuarto_paid_monthly) | Décimo 4to Acumulado: ${{ number_format((float)$detail->decimo_cuarto_amount, 2) }} @endif
        @if(!$detail->reserve_fund_paid_monthly && (float)$detail->reserve_fund_amount > 0) | Fondos Reserva Acumulado IESS: ${{ number_format((float)$detail->reserve_fund_amount, 2) }} @endif
    </p>

    <div class="footer">
        <div class="signature-box">Elaborado / Aprobado por<br>{{ $settings->company_name }}</div>
        <div class="signature-box" style="float: right;">Recibí Conforme<br>{{ $detail->employee->full_name }} ({{ $detail->employee->cedula }})</div>
    </div>
</body>
</html>