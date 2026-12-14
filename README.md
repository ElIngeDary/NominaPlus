# NominaPlus — Sistema Integral de Gestión de Talento Humano y Roles de Pago (Ecuador)

**NominaPlus** es una plataforma web Full-Stack diseñada bajo arquitectura desacoplada (**Laravel 13 REST API + React 19 SPA**) para administrar el ciclo completo de talento humano, parametrización laboral ecuatoriana (SBU, IESS, Décimos, Fondos de Reserva) y generación auditada de roles de pago con control de acceso basado en roles (**RBAC**).

---

## Arquitectura y Stack Tecnológico

| Capa | Tecnología | Detalles Técnicos |
| :--- | :--- | :--- |
| **Backend API** | PHP 8.3+ • Laravel 13 | API RESTful JSON (`/api/v1`), FormRequests, API Resources, DomPDF, Maatwebsite/FastExcel |
| **Base de Datos** | MySQL 8.0+ (Docker) | Motor InnoDB, `utf8mb4_unicode_ci`, precisión monetaria `DECIMAL(10, 2)` y tasas `DECIMAL(5, 4)` |
| **Seguridad & RBAC** | Laravel Sanctum | Tokens Bearer, Middleware de segregación de funciones por rol y aislamiento de datos ESS |
| **Frontend SPA** | React • Vite • Tailwind CSS v4 | Patrón Maestro-Detalle, componentes modulares, edición *inline* e iconos Lucide |

---

## Control de Acceso y Perfiles (RBAC — 4 Roles)

1. **Super Administrador (`admin`):**
   - Acceso dedicado desde consola administrativa (`/login` $\rightarrow$ ícono superior izquierdo).
   - Dashboard ejecutivo con métricas globales del sistema y CRUD completo de cuentas de usuario, roles y restablecimiento de claves.
2. **Talento Humano (`hr_manager`):**
   - Directorio Maestro-Detalle de colaboradores con búsqueda en tiempo real y filtros por estado (`Activo` / `Inactivo`).
   - Edición *inline* de nombres, información contractual, sueldo base, cuentas bancarias de acreditación y estado laboral.
   - Creación dinámica de cargos/puestos por departamento y actualización en vivo del **Salario Básico Unificado (SBU)**.
   - Importación masiva atómica (`.xlsx` / `.csv`) con reporte detallado de errores por fila y columna.
3. **Supervisor de Finanzas (`finance_auditor`):**
   - Auditoría de borradores de nómina (`draft`), revisión de cargas patronales y transición de aprobación inmutable (`approved`) o rechazo con observaciones.
4. **Trabajador — Portal ESS (`employee`):**
   - Acceso estrictamente aislado a su propio historial de roles de pago aprobados y descarga individual de comprobantes en **PDF**.

---

## Motor de Cálculo Laboral (Normativa Ecuador)

Todos los parámetros se leen dinámicamente desde `company_settings` y `contract_types`:

- **Valor Hora Ordinaria:** `base_salary / 240`
- **Horas Suplementarias (50%):** `valor_hora × 1.50 × horas_50` *(Grava IESS)*
- **Horas Extraordinarias (100%):** `valor_hora × 2.00 × horas_100` *(Grava IESS)*
- **Materia Gravada IESS:** `base_salary + horas_50 + horas_100 + bonos`
- **Aporte Personal IESS (9.45%):** Descontado al trabajador cuando `contract_type.applies_iess == true`.
- **Aporte Patronal IESS (11.15%):** Costo asumido por el empleador.
- **Beneficios Sociales:** Décimo Tercer Sueldo (`materia_gravada / 12`), Décimo Cuarto Sueldo (`SBU / 12`) y Fondos de Reserva (`8.33%`), configurables como **mensualizados** o **acumulados** por cada colaborador.
- **Inmutabilidad Histórica:** Al aprobar una nómina, los valores y porcentajes vigentes quedan congelados en `payroll_details` mediante *snapshots*.

---

## Estructura del Repositorio

```text
NominaPlus/
├── NominaPlus-api/             # Backend Laravel 13 (API RESTful + Sanctum + MySQL)
│   ├── app/Http/Controllers/   # Auth, Employees, CompanySettings, Payrolls, AdminUsers
│   ├── app/Services/           # Motor de cálculo y servicio de importación atómica
│   └── routes/api.php          # Endpoints protegidos v1
├── NominaPlus-web/             # Frontend React + Vite + Tailwind CSS v4
│   └── src/
│       ├── components/         # Navbar y módulos de Empleados (Modales y DetailPanel)
│       ├── context/            # AuthContext (Gestión de sesión y roles)
│       └── pages/              # LoginPage, EmployeesPage, AdminDashboardPage, EmployeePortalPage
├── SPEC.md                     # Especificación técnica y modelo relacional
└── README.md                   # Documentación principal del proyecto
```

---

## Instalación y Puesta en Marcha Local

### 1. Backend (`NominaPlus-api`)
```bash
cd NominaPlus-api
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

### 2. Frontend (`NominaPlus-web`)
```bash
cd NominaPlus-web
npm install
npm run dev
```

---

## Estado Actual del Desarrollo

- [x] Autenticación Sanctum + RBAC (4 roles) y Consola Root de Administración
- [x] Portal Autoservicio del Trabajador (ESS) con descarga de Rol de Pago en PDF
- [x] Módulo de Talento Humano (Maestro-Detalle, edición *inline*, SBU dinámico, creación de cargos e importación atómica Excel/CSV)
- [ ] Módulo de Generación de Nómina (`draft`), novedades de horas extras y flujo de aprobación financiera (`PayrollsPage`)