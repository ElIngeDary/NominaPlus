import { useEffect, useState } from 'react';
import {
  Building,
  CreditCard,
  Briefcase,
  CheckCircle2,
  XCircle,
  Loader2,
  Calculator,
  Pencil,
  Check,
  X,
} from 'lucide-react';
import api from '../../api/axios';

const ECUADOR_BANKS = [
  'Banco Pichincha',
  'Banco Guayaquil',
  'Produbanco',
  'Banco Bolivariano',
  'Banco Internacional',
  'Banco del Pacífico',
  'Banco Austro',
  'Cooperativa JEP',
];

const formatMoney = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(value || 0));

export default function EmployeeDetailPanel({
  selected,
  positions,
  contractTypes,
  sbu,
  onEmployeeUpdated,
  onStatusChanged,
  onNotify,
}) {
  // Edición inline de Nombres y Apellidos
  const [editingName, setEditingName] = useState(false);
  const [nameForm, setNameForm] = useState({ first_name: '', last_name: '' });
  const [savingName, setSavingName] = useState(false);

  // Edición inline de Información Contractual
  const [editingContract, setEditingContract] = useState(false);
  const [contractForm, setContractForm] = useState({
    position_id: '',
    contract_type_id: '',
    hire_date: '',
    email: '',
    phone: '',
    base_salary: '',
  });
  const [savingContract, setSavingContract] = useState(false);

  // Edición inline de Cuenta de Acreditación
  const [editingBank, setEditingBank] = useState(false);
  const [bankForm, setBankForm] = useState({
    bank_name: '',
    bank_account_type: 'ahorros',
    bank_account_number: '',
    address: '',
  });
  const [savingBank, setSavingBank] = useState(false);

  // Switch Activo / Inactivo
  const [togglingStatus, setTogglingStatus] = useState(false);

  // Cerrar modos de edición al cambiar de colaborador
  useEffect(() => {
    setEditingName(false);
    setEditingContract(false);
    setEditingBank(false);
  }, [selected?.id]);

  if (!selected) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center border border-brand-blush/70 text-slate-500">
        Selecciona un colaborador de la lista para ver su expediente completo.
      </div>
    );
  }

  // --- Lógica Nombres y Apellidos ---
  const startEditName = () => {
    setNameForm({
      first_name: selected.first_name || '',
      last_name: selected.last_name || '',
    });
    setEditingName(true);
  };

  const handleSaveName = async (e) => {
    e.preventDefault();
    if (!nameForm.first_name.trim() || !nameForm.last_name.trim()) return;
    setSavingName(true);
    try {
      const { data } = await api.put(`/employees/${selected.id}`, {
        first_name: nameForm.first_name.trim(),
        last_name: nameForm.last_name.trim(),
      });
      onEmployeeUpdated(data.data);
      setEditingName(false);
      onNotify('Nombre del colaborador actualizado correctamente.');
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      alert(firstErr || err.response?.data?.message || 'No se pudo actualizar el nombre.');
    } finally {
      setSavingName(false);
    }
  };

  // --- Lógica Información Contractual ---
  const startEditContract = () => {
    setContractForm({
      position_id: selected.position?.id || positions[0]?.id || '',
      contract_type_id: selected.contract_type?.id || contractTypes[0]?.id || '',
      hire_date: selected.hire_date || '',
      email: selected.email || '',
      phone: selected.phone || '',
      base_salary: selected.base_salary ?? selected.compensation?.base_salary ?? sbu,
    });
    setEditingContract(true);
  };

  const handleSaveContract = async (e) => {
    e.preventDefault();
    setSavingContract(true);
    try {
      const { data } = await api.put(`/employees/${selected.id}`, {
        position_id: Number(contractForm.position_id),
        contract_type_id: Number(contractForm.contract_type_id),
        hire_date: contractForm.hire_date,
        email: contractForm.email,
        phone: contractForm.phone,
        base_salary: Number(contractForm.base_salary),
      });
      onEmployeeUpdated(data.data);
      setEditingContract(false);
      onNotify('Información contractual actualizada correctamente.');
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      alert(firstErr || err.response?.data?.message || 'No se pudo actualizar la información contractual.');
    } finally {
      setSavingContract(false);
    }
  };

  // --- Lógica Cuenta Bancaria y Domicilio ---
  const startEditBank = () => {
    setBankForm({
      bank_name: selected.bank?.bank_name || selected.bank_name || 'Banco Pichincha',
      bank_account_type: selected.bank?.account_type || selected.bank_account_type || 'ahorros',
      bank_account_number: selected.bank?.account_number || selected.bank_account_number || '',
      address: selected.address || '',
    });
    setEditingBank(true);
  };

  const handleSaveBank = async (e) => {
    e.preventDefault();
    setSavingBank(true);
    try {
      const { data } = await api.put(`/employees/${selected.id}`, bankForm);
      onEmployeeUpdated(data.data);
      setEditingBank(false);
      onNotify('Datos de acreditación actualizados correctamente.');
    } catch (err) {
      alert(err.response?.data?.message || 'No se pudo guardar la cuenta bancaria.');
    } finally {
      setSavingBank(false);
    }
  };

  // --- Switch Estado ---
  const handleToggleStatus = async () => {
    if (togglingStatus) return;
    const isCurrentlyActive = selected.status === 'active';
    const nextStatus = isCurrentlyActive ? 'inactive' : 'active';
    const fullName = selected.full_name || `${selected.first_name} ${selected.last_name}`;

    const confirmed = window.confirm(
      isCurrentlyActive
        ? `¿Estás seguro de marcar a ${fullName} como INACTIVO? Dejará de incluirse en las próximas generaciones de nómina.`
        : `¿Deseas reactivar el expediente de ${fullName} como ACTIVO?`
    );
    if (!confirmed) return;

    setTogglingStatus(true);
    try {
      const { data } = await api.put(`/employees/${selected.id}`, { status: nextStatus });
      onStatusChanged(data.data, nextStatus, fullName);
    } catch (err) {
      alert(err.response?.data?.message || 'No se pudo cambiar el estado del colaborador.');
    } finally {
      setTogglingStatus(false);
    }
  };

  // --- Proyección Mensual ---
  const base = Number(selected.base_salary ?? selected.compensation?.base_salary ?? 0);
  const appliesIess = selected.contract_type?.applies_iess ?? true;
  const iessPersonal = selected.compensation?.iess_personal_estimate
    ? Number(selected.compensation.iess_personal_estimate)
    : appliesIess
    ? base * 0.0945
    : 0;
  const iessPatronal = selected.compensation?.iess_employer_estimate
    ? Number(selected.compensation.iess_employer_estimate)
    : appliesIess
    ? base * 0.1115
    : 0;
  const d13 = selected.decimo_tercero_mensualizado ? base / 12 : 0;
  const d14 = selected.decimo_cuarto_mensualizado ? Number(sbu) / 12 : 0;
  const fr = selected.fondos_reserva_mensualizado ? base * 0.0833 : 0;
  const estimatedNet = base + d13 + d14 + fr - iessPersonal;

  return (
    <div className="bg-white rounded-2xl border border-brand-blush/70 shadow-xs overflow-hidden">
      {/* Cabecera del expediente */}
      <div className="p-6 bg-gradient-to-r from-brand-cream via-brand-cream/60 to-brand-sky/20 border-b border-brand-blush/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-md bg-white text-xs font-mono font-bold text-slate-800 border border-brand-blush">
              {selected.employee_code}
            </span>
            <span className="text-xs font-semibold text-slate-600">C.I. {selected.cedula}</span>

            <button
              type="button"
              role="switch"
              aria-checked={selected.status === 'active'}
              disabled={togglingStatus}
              onClick={handleToggleStatus}
              title="Cambiar estado laboral del colaborador"
              className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/90 border border-brand-blush shadow-2xs cursor-pointer disabled:opacity-60"
            >
              <span
                className={`relative inline-flex h-4 w-8 shrink-0 items-center rounded-full transition-colors ${
                  selected.status === 'active' ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                    selected.status === 'active' ? 'translate-x-4' : 'translate-x-1'
                  }`}
                />
              </span>
              <span
                className={`text-[11px] font-bold uppercase ${
                  selected.status === 'active' ? 'text-emerald-700' : 'text-slate-600'
                }`}
              >
                {togglingStatus
                  ? 'Actualizando...'
                  : selected.status === 'active'
                  ? 'Activo'
                  : 'Inactivo'}
              </span>
            </button>
          </div>

          {/* Nombre del colaborador con edición inline */}
          {editingName ? (
            <form onSubmit={handleSaveName} className="mt-2 space-y-2 max-w-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                    Nombres
                  </label>
                  <input
                    type="text"
                    required
                    value={nameForm.first_name}
                    onChange={(e) => setNameForm((p) => ({ ...p, first_name: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-brand-blush bg-white text-sm font-semibold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                    Apellidos
                  </label>
                  <input
                    type="text"
                    required
                    value={nameForm.last_name}
                    onChange={(e) => setNameForm((p) => ({ ...p, last_name: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-brand-blush bg-white text-sm font-semibold text-slate-900"
                  />
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="submit"
                  disabled={savingName}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-brand-coral text-slate-900 font-bold text-xs cursor-pointer disabled:opacity-60"
                >
                  {savingName ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  Guardar Nombre
                </button>
                <button
                  type="button"
                  onClick={() => setEditingName(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold text-xs cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> Cancelar
                </button>
              </div>
            </form>
          ) : (
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">
                {selected.full_name || `${selected.first_name} ${selected.last_name}`}
              </h2>
              <button
                type="button"
                onClick={startEditName}
                title="Editar nombres y apellidos"
                className="p-1.5 rounded-lg bg-white/90 hover:bg-white text-slate-700 border border-brand-blush shadow-2xs transition cursor-pointer shrink-0"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <p className="text-sm text-slate-700 font-medium mt-0.5">
            {selected.position?.title} •{' '}
            <span className="text-slate-500">
              {selected.department?.name ||
                selected.position?.department?.name ||
                'Departamento General'}
            </span>
          </p>
        </div>

        <div className="bg-white/90 px-4 py-3 rounded-xl border border-brand-blush text-left sm:text-right shrink-0">
          <span className="block text-[11px] font-semibold uppercase text-slate-500">
            Sueldo Base Nominal
          </span>
          <span className="text-2xl font-extrabold text-slate-900">{formatMoney(base)}</span>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* TARJETA 1: INFORMACIÓN CONTRACTUAL CON LÁPIZ DE EDICIÓN */}
          <div className="p-4 rounded-xl bg-[#FAF7F6] border border-brand-blush/60 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-brand-coral" />
                Información Contractual
              </h3>

              {!editingContract && (
                <button
                  type="button"
                  onClick={startEditContract}
                  title="Editar información contractual y sueldo"
                  className="p-1.5 rounded-lg bg-white hover:bg-brand-cream text-slate-700 border border-brand-blush shadow-2xs transition cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {editingContract ? (
              <form onSubmit={handleSaveContract} className="space-y-2.5 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Cargo / Puesto</label>
                    <select
                      value={contractForm.position_id}
                      onChange={(e) =>
                        setContractForm((p) => ({ ...p, position_id: e.target.value }))
                      }
                      className="w-full px-2 py-1.5 rounded-lg border border-brand-blush bg-white text-slate-900"
                    >
                      {positions.map((pos) => (
                        <option key={pos.id} value={pos.id}>
                          {pos.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Tipo Contrato</label>
                    <select
                      value={contractForm.contract_type_id}
                      onChange={(e) =>
                        setContractForm((p) => ({ ...p, contract_type_id: e.target.value }))
                      }
                      className="w-full px-2 py-1.5 rounded-lg border border-brand-blush bg-white text-slate-900"
                    >
                      {contractTypes.map((ct) => (
                        <option key={ct.id} value={ct.id}>
                          {ct.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Fecha Ingreso</label>
                    <input
                      type="date"
                      required
                      value={contractForm.hire_date}
                      onChange={(e) =>
                        setContractForm((p) => ({ ...p, hire_date: e.target.value }))
                      }
                      className="w-full px-2 py-1.5 rounded-lg border border-brand-blush bg-white text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">
                      Sueldo Base ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min={sbu}
                      required
                      value={contractForm.base_salary}
                      onChange={(e) =>
                        setContractForm((p) => ({ ...p, base_salary: e.target.value }))
                      }
                      className="w-full px-2 py-1.5 rounded-lg border border-brand-blush bg-white text-slate-900 font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Correo</label>
                    <input
                      type="email"
                      required
                      value={contractForm.email}
                      onChange={(e) => setContractForm((p) => ({ ...p, email: e.target.value }))}
                      className="w-full px-2 py-1.5 rounded-lg border border-brand-blush bg-white text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Teléfono</label>
                    <input
                      type="text"
                      required
                      value={contractForm.phone}
                      onChange={(e) => setContractForm((p) => ({ ...p, phone: e.target.value }))}
                      className="w-full px-2 py-1.5 rounded-lg border border-brand-blush bg-white text-slate-900"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setEditingContract(false)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={savingContract}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-brand-coral text-slate-900 font-bold cursor-pointer disabled:opacity-60"
                  >
                    {savingContract ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                    Guardar
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-sm space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Tipo Contrato:</span>
                  <span className="font-semibold text-slate-800">
                    {selected.contract_type?.name || 'Indefinido'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Fecha Ingreso:</span>
                  <span className="font-semibold text-slate-800">{selected.hire_date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Correo:</span>
                  <span className="font-medium text-slate-800">{selected.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Teléfono:</span>
                  <span className="font-medium text-slate-800">{selected.phone}</span>
                </div>
              </div>
            )}
          </div>

          {/* TARJETA 2: CUENTA DE ACREDITACIÓN CON LÁPIZ DE EDICIÓN */}
          <div className="p-4 rounded-xl bg-[#FAF7F6] border border-brand-blush/60 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-brand-sky" />
                Cuenta de Acreditación
              </h3>

              {!editingBank && (
                <button
                  type="button"
                  onClick={startEditBank}
                  title="Editar cuenta bancaria y dirección"
                  className="p-1.5 rounded-lg bg-white hover:bg-brand-cream text-slate-700 border border-brand-blush shadow-2xs transition cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {editingBank ? (
              <form onSubmit={handleSaveBank} className="space-y-2.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Institución Bancaria
                  </label>
                  <select
                    value={bankForm.bank_name}
                    onChange={(e) => setBankForm((p) => ({ ...p, bank_name: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-brand-blush bg-white text-slate-900"
                  >
                    <option value="">Sin institución asignada</option>
                    {ECUADOR_BANKS.map((bank) => (
                      <option key={bank} value={bank}>
                        {bank}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Tipo</label>
                    <select
                      value={bankForm.bank_account_type}
                      onChange={(e) =>
                        setBankForm((p) => ({ ...p, bank_account_type: e.target.value }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-brand-blush bg-white text-slate-900"
                    >
                      <option value="ahorros">Ahorros</option>
                      <option value="corriente">Corriente</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">N° de Cuenta</label>
                    <input
                      type="text"
                      placeholder="Ej. 2204589123"
                      value={bankForm.bank_account_number}
                      onChange={(e) =>
                        setBankForm((p) => ({ ...p, bank_account_number: e.target.value }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-brand-blush bg-white text-slate-900 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Dirección</label>
                  <input
                    type="text"
                    value={bankForm.address}
                    onChange={(e) => setBankForm((p) => ({ ...p, address: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-brand-blush bg-white text-slate-900"
                  />
                </div>

                <div className="flex justify-end gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setEditingBank(false)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={savingBank}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-brand-coral text-slate-900 font-bold cursor-pointer disabled:opacity-60"
                  >
                    {savingBank ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                    Guardar
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-sm space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Institución:</span>
                  <span className="font-semibold text-slate-800">
                    {selected.bank?.bank_name || selected.bank_name || 'Sin registrar'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tipo de Cuenta:</span>
                  <span className="font-semibold text-slate-800 capitalize">
                    {selected.bank?.bank_name || selected.bank_name
                      ? selected.bank?.account_type || selected.bank_account_type || '-'
                      : '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Número:</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {selected.bank?.account_number || selected.bank_account_number || 'Pendiente'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Dirección:</span>
                  <span className="font-medium text-slate-800 truncate max-w-[190px]">
                    {selected.address}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Beneficios Sociales */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
            <Building className="w-4 h-4 text-brand-coral" />
            Modalidad de Beneficios Sociales (Ecuador)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                label: 'Décimo Tercer Sueldo',
                monthly: Boolean(
                  selected.decimo_tercero_mensualizado ??
                    selected.benefits_preferences?.decimo_tercero_mensualizado
                ),
              },
              {
                label: 'Décimo Cuarto Sueldo',
                monthly: Boolean(
                  selected.decimo_cuarto_mensualizado ??
                    selected.benefits_preferences?.decimo_cuarto_mensualizado
                ),
              },
              {
                label: 'Fondos de Reserva',
                monthly: Boolean(
                  selected.fondos_reserva_mensualizado ??
                    selected.benefits_preferences?.fondos_reserva_mensualizado
                ),
              },
            ].map((b) => (
              <div
                key={b.label}
                className="p-3 rounded-xl border border-brand-blush/70 bg-white flex items-center justify-between"
              >
                <span className="text-xs font-semibold text-slate-700">{b.label}</span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    b.monthly ? 'bg-brand-sky/30 text-slate-900' : 'bg-brand-cream text-slate-700'
                  }`}
                >
                  {b.monthly ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 text-emerald-700" /> Mensual
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3 h-3 text-amber-700" /> Acumulado
                    </>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Proyección Mensual */}
        <div className="p-4 rounded-xl bg-brand-cream/50 border border-brand-blush">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-3 flex items-center gap-1.5">
            <Calculator className="w-4 h-4 text-brand-coral" />
            Proyección Mensual Base (Sin Horas Extras)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div className="bg-white p-3 rounded-lg border border-brand-blush/50">
              <span className="block text-[11px] text-slate-500">IESS Personal (9.45%)</span>
              <span className="font-bold text-rose-700">-{formatMoney(iessPersonal)}</span>
            </div>
            <div className="bg-white p-3 rounded-lg border border-brand-blush/50">
              <span className="block text-[11px] text-slate-500">IESS Patronal (11.15%)</span>
              <span className="font-bold text-slate-800">{formatMoney(iessPatronal)}</span>
            </div>
            <div className="bg-white p-3 rounded-lg border border-brand-blush/50">
              <span className="block text-[11px] text-slate-500">Beneficios Mensuales</span>
              <span className="font-bold text-emerald-700">
                +{formatMoney(d13 + d14 + fr)}
              </span>
            </div>
            <div className="bg-brand-sky/25 p-3 rounded-lg border border-brand-sky/60">
              <span className="block text-[11px] font-semibold text-slate-700">
                Líquido Estimado
              </span>
              <span className="font-extrabold text-slate-900">{formatMoney(estimatedNet)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}