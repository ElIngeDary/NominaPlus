import { useEffect, useState, useCallback } from 'react';
import {
  Users,
  Search,
  UserPlus,
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import api from '../api/axios';
import ImportEmployeesModal from '../components/employees/ImportEmployeesModal';
import CreateEmployeeModal from '../components/employees/CreateEmployeeModal';
import EmployeeDetailPanel from '../components/employees/EmployeeDetailPanel';

const ECUADOR_BANKS = [
  'Banco Pichincha',
  'Banco Guayaquil',
  'Produbanco',
  'Banco Bolivariano',
  'Banco Internacional',
  'Banco del Pacífico',
  'Banco del Austro',
  'Cooperativa JEP',
];

const formatMoney = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(value || 0));

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  // Catálogos y Parámetros Legales
  const [positions, setPositions] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [contractTypes, setContractTypes] = useState([]);
  const [sbu, setSbu] = useState(482);
  const [editingSbu, setEditingSbu] = useState(false);
  const [sbuInput, setSbuInput] = useState('482.00');
  const [savingSbu, setSavingSbu] = useState(false);

  // Control de Modales
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/employees', {
        params: {
          search: search || undefined,
          status: statusFilter || undefined,
          per_page: 50,
        },
      });
      const list = data.data || [];
      setEmployees(list);
      setSelected((prev) => {
        if (prev && list.some((e) => e.id === prev.id)) {
          return list.find((e) => e.id === prev.id);
        }
        return list[0] || null;
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar la nómina de empleados.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEmployees();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchEmployees]);

  useEffect(() => {
    const loadCatalogsAndSettings = async () => {
      try {
        const [catRes, setRes] = await Promise.allSettled([
          api.get('/catalogs'),
          api.get('/company-settings'),
        ]);

        if (catRes.status === 'fulfilled') {
          const payload = catRes.value.data?.data || catRes.value.data || {};
          if (Array.isArray(payload.contract_types)) {
            setContractTypes(payload.contract_types);
          }
          if (Array.isArray(payload.departments)) {
            setDepartments(payload.departments);
            const flattened = payload.departments.flatMap((dept) =>
              (dept.positions || []).map((pos) => ({
                ...pos,
                department_name: dept.name,
              }))
            );
            setPositions(flattened);
          } else if (Array.isArray(payload.positions)) {
            setPositions(payload.positions);
          }
        }

        if (setRes.status === 'fulfilled') {
          const settings = setRes.value.data?.data || setRes.value.data;
          if (settings?.sbu_amount) {
            setSbu(Number(settings.sbu_amount));
          }
        }
      } catch {
        // Fallback silencioso
      }
    };
    loadCatalogsAndSettings();
  }, []);

  const handleSaveSbu = async () => {
    const numericSbu = Number(sbuInput);
    if (Number.isNaN(numericSbu) || numericSbu <= 0) return;
    setSavingSbu(true);
    try {
      await api.put('/company-settings', { sbu_amount: numericSbu });
      setSbu(numericSbu);
      setEditingSbu(false);
      showToast(`SBU actualizado a ${formatMoney(numericSbu)}.`);
    } catch (err) {
      alert(err.response?.data?.message || 'No se pudo actualizar el SBU.');
    } finally {
      setSavingSbu(false);
    }
  };

  return (
    <div className="space-y-5">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-medium shadow-lg border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-brand-coral shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Cabecera de acciones y SBU editable */}
      <div className="bg-white rounded-2xl p-5 border border-brand-blush/70 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-brand-coral" />
            Directorio de Talento Humano
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Gestiona expedientes, contratos ecuatorianos, parámetros IESS y cargas masivas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brand-cream border border-brand-blush text-xs sm:text-sm">
            <span className="font-semibold text-slate-600">SBU Vigente:</span>
            {editingSbu ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  step="0.01"
                  value={sbuInput}
                  onChange={(e) => setSbuInput(e.target.value)}
                  className="w-24 px-2 py-1 rounded-lg bg-white border border-brand-coral font-bold text-slate-900"
                />
                <button
                  type="button"
                  onClick={handleSaveSbu}
                  disabled={savingSbu}
                  className="px-2.5 py-1 rounded-lg bg-brand-coral font-bold text-slate-900 cursor-pointer"
                >
                  {savingSbu ? '...' : 'OK'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSbuInput(String(sbu));
                  setEditingSbu(true);
                }}
                title="Clic para actualizar el Salario Básico Unificado"
                className="font-extrabold text-slate-900 underline decoration-brand-coral decoration-2 underline-offset-2 cursor-pointer"
              >
                {formatMoney(sbu)}
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowImportModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-sky/30 hover:bg-brand-sky/50 text-slate-900 font-semibold text-xs sm:text-sm border border-brand-sky/60 transition cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Importar Excel / CSV
          </button>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-coral hover:bg-[#e59277] text-slate-900 font-semibold text-xs sm:text-sm shadow-xs transition cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Nuevo Empleado
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Contenedor Maestro-Detalle */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* COLUMNA MAESTRO */}
        <div className="lg:col-span-5 xl:col-span-4 bg-white rounded-2xl border border-brand-blush/70 shadow-xs overflow-hidden">
          <div className="p-4 bg-brand-cream/60 border-b border-brand-blush/60 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nombre, cédula o código..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-brand-blush text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-coral"
              />
            </div>

            <div className="flex gap-1.5">
              {[
                { key: 'active', label: 'Activos' },
                { key: 'inactive', label: 'Inactivos' },
                { key: '', label: 'Todos' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    statusFilter === tab.key
                      ? 'bg-brand-coral text-slate-900 shadow-2xs'
                      : 'bg-white/70 text-slate-600 hover:bg-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-[65vh] overflow-y-auto">
            {loading ? (
              <div className="py-12 text-center text-slate-500">
                <Loader2 className="w-6 h-6 animate-spin text-brand-coral mx-auto mb-2" />
                <p className="text-xs">Cargando colaboradores...</p>
              </div>
            ) : employees.length === 0 ? (
              <div className="py-12 px-4 text-center text-slate-500 text-sm">
                No se encontraron empleados con ese criterio.
              </div>
            ) : (
              employees.map((emp) => {
                const isSelected = selected?.id === emp.id;
                const fullName = emp.full_name || `${emp.first_name} ${emp.last_name}`;
                const salaryVal = emp.base_salary ?? emp.compensation?.base_salary ?? 0;
                return (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => setSelected(emp)}
                    className={`w-full text-left p-4 transition flex items-center justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-brand-cream/90 border-l-4 border-brand-coral'
                        : 'hover:bg-brand-cream/30'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-brand-sky/25 text-slate-800">
                          {emp.employee_code}
                        </span>
                        <span className="text-xs text-slate-500">{emp.cedula}</span>
                      </div>
                      <p className="font-bold text-slate-900 text-sm truncate mt-1">{fullName}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {emp.position?.title || 'Sin cargo'}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="block text-sm font-extrabold text-slate-900">
                        {formatMoney(salaryVal)}
                      </span>
                      <span
                        className={`inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full mt-1 ${
                          emp.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {emp.status === 'active' ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* COLUMNA DETALLE MODULARIZADA */}
        <div className="lg:col-span-7 xl:col-span-8">
          <EmployeeDetailPanel
            selected={selected}
            positions={positions}
            contractTypes={contractTypes}
            sbu={sbu}
            onEmployeeUpdated={(updated) => {
              setSelected(updated);
              setEmployees((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
            }}
            onStatusChanged={(updated, nextStatus, fullName) => {
              setSelected(updated);
              showToast(
                nextStatus === 'inactive'
                  ? `El colaborador ${fullName} pasó a estado INACTIVO.`
                  : `El colaborador ${fullName} pasó a estado ACTIVO.`
              );
              fetchEmployees();
            }}
            onNotify={showToast}
          />
        </div>
      </div>

      {/* MODALES MODULARIZADOS */}
      {showImportModal && (
        <ImportEmployeesModal
          onClose={() => setShowImportModal(false)}
          onSuccess={() => {
            setShowImportModal(false);
            fetchEmployees();
          }}
        />
      )}

      {showCreateModal && (
        <CreateEmployeeModal
          positions={positions}
          departments={departments}
          contractTypes={contractTypes}
          sbu={sbu}
          onPositionCreated={(newPos) => setPositions((prev) => [...prev, newPos])}
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchEmployees();
          }}
        />
      )}
    </div>
  );
}