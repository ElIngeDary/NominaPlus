# SPEC.md — NominaPlus API (Sistema de Nómina Configurable)

## 1. Visión y Arquitectura General
- **Nombre del Sistema:** NominaPlus
- **Modelo de Despliegue:** Single-Tenant Configurable por Sector (una organización, parámetros globales dinámicos adaptables a cualquier sector productivo; enfoque inicial: Construcción y Ferretería).
- **Stack Tecnológico:**
  - **Backend:** PHP 8.3+ / Laravel 13 (API RESTful JSON)
  - **Base de Datos:** MySQL 8.0+ en Docker (Motor InnoDB, `utf8mb4_unicode_ci`, precisión monetaria `DECIMAL(10, 2)` y tasas `DECIMAL(5, 4)`)
  - **Autenticación & Seguridad:** Laravel Sanctum (Tokens) + RBAC mediante Policies/Roles
  - **Procesamiento:** Importación masiva atómica (`.xlsx`/`.csv`) y generación de PDFs individuales
  - **Frontend (Consumidor):** SPA en React (Patrón Maestro-Detalle / DataGrid estructurado)

---

## 2. Control de Acceso y Roles (RBAC — 4 Perfiles)
1. **`admin` (Super Administrador):**
   - Gestiona cuentas de usuario y asignación de roles.
   - Configura los parámetros globales de la organización y del sector (`company_settings`).
   - Acceso total de auditoría y mantenimiento.
2. **`hr_manager` (Talento Humano / RRHH):**
   - CRUD completo de Departamentos, Cargos, Tipos de Contrato y Empleados (ficha individual y carga masiva Excel).
   - Registra novedades mensuales (horas suplementarias `50%`, extraordinarias `100%`, bonos, descuentos).
   - Genera y recalcula la nómina mensual en estado **`draft` (Borrador)**.
3. **`finance_auditor` (Supervisor de Finanzas / Auditor):**
   - Audita borradores de nómina y puede ajustar parámetros financieros/tasas del sector.
   - Ejecuta la transición crítica de estado: **`draft` -> `approved`** (o rechaza el borrador devolviéndolo a RRHH con observaciones).
4. **`employee` (Trabajador — Portal ESS):**
   - Acceso estrictamente aislado a sus propios registros (`employee_id === auth()->user()->employee->id`).
   - Visualiza su historial de roles aprobados y descarga su Rol de Pagos en PDF.

---

## 3. Reglas de Negocio Laborales (Ecuador — Motor de Cálculo)
Todos los porcentajes y valores base se leen dinámicamente desde `company_settings` y `contract_types`:
- **Valor Hora Ordinaria:** `base_salary / 240`
- **Horas Suplementarias (`50%`):** `valor_hora * overtime_50_multiplier (1.50) * horas_50` *(Grava IESS)*
- **Horas Extraordinarias (`100%`):** `valor_hora * overtime_100_multiplier (2.00) * horas_100` *(Grava IESS)*
- **Materia Gravada (Base Imponible IESS):** `base_salary + overtime_50_amount + overtime_100_amount + bonuses_amount`
- **Aporte Personal IESS (`9.45%`):** Si `contract_type.applies_iess == true`, `taxable_income * iess_personal_rate` *(Se descuenta al trabajador)*; caso contrario `0.00`.
- **Aporte Patronal IESS (`11.15%`):** Si `contract_type.applies_iess == true`, `taxable_income * iess_employer_rate` *(Costo asumido por la empresa)*; caso contrario `0.00`.
- **Décimo Tercer Sueldo:** Si `contract_type.applies_benefits == true`, `taxable_income / 12` *(No grava IESS. Si `decimo_tercero_mensualizado == true` se suma al líquido a recibir; si es `false` se registra como provisión acumulada)*.
- **Décimo Cuarto Sueldo:** Si `contract_type.applies_benefits == true`, `sbu_amount / 12` *(No grava IESS. Depende del SBU vigente y la región `costa`/`sierra` para su pago acumulado)*.
- **Fondos de Reserva (`8.33%`):** Si `contract_type.applies_benefits == true` y antigüedad >= 13 meses (`hire_date`), `taxable_income * reserve_fund_rate` *(Mensualizado o acumulado según ficha del empleado)*.
- **Líquido a Recibir (`net_salary`):** `taxable_income - iess_personal_amount + (decimos/fondos mensualizados) - other_deductions_amount`
- **Costo Total Empresa (`total_employer_cost`):** `taxable_income + iess_employer_amount + decimo_tercero_amount + decimo_cuarto_amount + reserve_fund_amount`

---

## 4. Máquina de Estados de la Nómina (Inmutabilidad)
- **`draft` (Borrador):** Creada por RRHH. Permite recalcular montos y editar novedades.
- **`approved` (Aprobada / Cerrada):** Aprobada por Finanzas. **Inmutable (Read-Only):** ningún endpoint permite modificar montos o porcentajes históricos de un período cerrado.
- **`paid` (Pagada):** Confirmación de transferencia bancaria realizada.

---

## 5. Modelo de Datos Relacional (MySQL)

### 5.1 `company_settings` (Parametrización Global / Sectorial)
- `id` (PK)
- `company_name` VARCHAR(150)
- `ruc` VARCHAR(13)
- `sector_name` VARCHAR(100) — *Ej: "Construcción y Ferretería"*
- `region` ENUM('costa', 'sierra') — *Define ciclo de Décimo Cuarto*
- `sbu_amount` DECIMAL(10, 2) — *Default: 482.00*
- `iess_personal_rate` DECIMAL(5, 4) — *Default: 0.0945*
- `iess_employer_rate` DECIMAL(5, 4) — *Default: 0.1115*
- `reserve_fund_rate` DECIMAL(5, 4) — *Default: 0.0833*
- `overtime_50_multiplier` DECIMAL(4, 2) — *Default: 1.50*
- `overtime_100_multiplier` DECIMAL(4, 2) — *Default: 2.00*
- `timestamps`

### 5.2 `departments` (Áreas / Departamentos)
- `id` (PK)
- `name` VARCHAR(100) UNIQUE
- `code` VARCHAR(20) UNIQUE
- `is_active` BOOLEAN DEFAULT true
- `timestamps`

### 5.3 `positions` (Cargos / Roles Operativos)
- `id` (PK)
- `department_id` (FK -> `departments.id`)
- `title` VARCHAR(100)
- `min_salary` DECIMAL(10, 2)
- `is_active` BOOLEAN DEFAULT true
- `timestamps`

### 5.4 `contract_types` (Tipos de Contrato Paramétricos por Sector)
- `id` (PK)
- `name` VARCHAR(100) UNIQUE — *Ej: "Indefinido", "Por Obra Cierta", "Eventual", "Pasantía"*
- `code` VARCHAR(20) UNIQUE
- `applies_iess` BOOLEAN DEFAULT true
- `applies_benefits` BOOLEAN DEFAULT true
- `is_active` BOOLEAN DEFAULT true
- `timestamps`

### 5.5 `users` (Autenticación y Roles del Sistema)
- `id` (PK)
- `name` VARCHAR(150)
- `email` VARCHAR(150) UNIQUE
- `password` VARCHAR(255)
- `role` ENUM('admin', 'hr_manager', 'finance_auditor', 'employee') DEFAULT 'employee'
- `is_active` BOOLEAN DEFAULT true
- `timestamps`

### 5.6 `employees` (Maestro de Talento Humano)
- `id` (PK)
- `user_id` (FK nullable -> `users.id`, UNIQUE)
- `position_id` (FK -> `positions.id`)
- `contract_type_id` (FK -> `contract_types.id`)
- `employee_code` VARCHAR(20) UNIQUE — *Autogenerado: EMP-0001*
- `cedula` VARCHAR(10) UNIQUE
- `first_name` VARCHAR(100)
- `last_name` VARCHAR(100)
- `birth_date` DATE — *(La edad se calcula dinámicamente en backend/frontend)*
- `gender` ENUM('M', 'F', 'O')
- `email` VARCHAR(150) UNIQUE
- `phone` VARCHAR(20)
- `address` VARCHAR(255)
- `bank_name` VARCHAR(100) NULL
- `bank_account_type` ENUM('ahorros', 'corriente') NULL
- `bank_account_number` VARCHAR(30) NULL
- `base_salary` DECIMAL(10, 2)
- `hire_date` DATE
- `termination_date` DATE NULL
- `status` ENUM('active', 'inactive') DEFAULT 'active'
- `decimo_tercero_mensualizado` BOOLEAN DEFAULT true
- `decimo_cuarto_mensualizado` BOOLEAN DEFAULT true
- `fondos_reserva_mensualizado` BOOLEAN DEFAULT true
- `deleted_at` TIMESTAMP NULL — *(SoftDeletes para auditoría)*
- `timestamps`

### 5.7 `payrolls` (Cabecera de Período Mensual)
- `id` (PK)
- `year` SMALLINT UNSIGNED
- `month` TINYINT UNSIGNED — *(UNIQUE compuesto: `year` + `month`)*
- `status` ENUM('draft', 'approved', 'paid') DEFAULT 'draft'
- `rejection_reason` TEXT NULL
- `generated_by` (FK -> `users.id`)
- `approved_by` (FK nullable -> `users.id`)
- `approved_at` TIMESTAMP NULL
- `timestamps`

### 5.8 `payroll_details` (Snapshots Inmutables del Rol de Pago)
- `id` (PK)
- `payroll_id` (FK -> `payrolls.id`)
- `employee_id` (FK -> `employees.id`)
- `snapshot_position_title` VARCHAR(100)
- `snapshot_department_name` VARCHAR(100)
- `snapshot_contract_type` VARCHAR(100)
- `snapshot_base_salary` DECIMAL(10, 2)
- `overtime_50_hours` DECIMAL(5, 2) DEFAULT 0.00
- `overtime_50_amount` DECIMAL(10, 2) DEFAULT 0.00
- `overtime_100_hours` DECIMAL(5, 2) DEFAULT 0.00
- `overtime_100_amount` DECIMAL(10, 2) DEFAULT 0.00
- `bonuses_amount` DECIMAL(10, 2) DEFAULT 0.00
- `taxable_income` DECIMAL(10, 2)
- `iess_personal_rate_applied` DECIMAL(5, 4)
- `iess_personal_amount` DECIMAL(10, 2)
- `iess_employer_rate_applied` DECIMAL(5, 4)
- `iess_employer_amount` DECIMAL(10, 2)
- `decimo_tercero_amount` DECIMAL(10, 2)
- `decimo_tercero_paid_monthly` BOOLEAN
- `decimo_cuarto_amount` DECIMAL(10, 2)
- `decimo_cuarto_paid_monthly` BOOLEAN
- `reserve_fund_amount` DECIMAL(10, 2)
- `reserve_fund_paid_monthly` BOOLEAN
- `other_deductions_amount` DECIMAL(10, 2) DEFAULT 0.00
- `net_salary` DECIMAL(10, 2)
- `total_employer_cost` DECIMAL(10, 2)
- `timestamps`

---

## 6. Reglas de Importación Masiva (Excel / CSV)
- **Atomicidad:** Envuelta en `DB::transaction()`. Si una sola fila contiene errores (cédula duplicada en BD o repetida dentro del Excel, email existente, `base_salary < sbu_amount`, cargo/contrato inexistente o fecha inválida), se revierte toda la operación (`rollback`) y se devuelve HTTP `422` con un arreglo detallado de errores por fila y columna:
  `[{ "row": 4, "field": "cedula", "value": "0912345678", "message": "La cédula ya está registrada en el sistema." }]`.