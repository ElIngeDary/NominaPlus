import { useState } from 'react';
import { UserPlus, Loader2, X, Plus, Check } from 'lucide-react';
import api from '../../api/axios';

export default function CreateEmployeeModal({
  positions,
  departments = [],
  contractTypes,
  sbu,
  onPositionCreated,
  onClose,
  onSuccess,
}) {
  const [form, setForm] = useState({
    position_id: positions[0]?.id || '',
    contract_type_id: contractTypes[0]?.id || '',
    cedula: '',
    first_name: '',
    last_name: '',
    birth_date: '1994-05-15',
    gender: 'M',
    email: '',
    phone: '',
    address: '',
    bank_name: '',
    bank_account_type: 'ahorros',
    bank_account_number: '',
    base_salary: sbu,
    hire_date: new Date().toISOString().slice(0, 10),
    decimo_tercero_mensualizado: true,
    decimo_cuarto_mensualizado: true,
    fondos_reserva_mensualizado: true,
  });

  // Estado para creación rápida de cargo inline
  const [creatingPosition, setCreatingPosition] = useState(false);
  const [newPosTitle, setNewPosTitle] = useState('');
  const [newPosDeptId, setNewPosDeptId] = useState(departments[0]?.id || 1);
  const [savingPos, setSavingPos] = useState(false);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleCreatePosition = async () => {
    if (!newPosTitle.trim()) return;
    setSavingPos(true);
    setErrorMsg('');
    try {
      const { data } = await api.post('/positions', {
        department_id: Number(newPosDeptId),
        title: newPosTitle.trim(),
      });
      const created = data.data;
      onPositionCreated?.(created);
      setForm((prev) => ({ ...prev, position_id: created.id }));
      setNewPosTitle('');
      setCreatingPosition(false);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'No se pudo crear el cargo.');
    } finally {
      setSavingPos(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    try {
      await api.post('/employees', {
        ...form,
        position_id: Number(form.position_id),
        contract_type_id: Number(form.contract_type_id),
        base_salary: Number(form.base_salary),
      });
      onSuccess();
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      setErrorMsg(firstErr || err.response?.data?.message || 'Error al registrar empleado.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-brand-blush shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 bg-brand-cream border-b border-brand-blush flex items-center justify-between">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-brand-coral" />
            Registrar Nuevo Colaborador
          </h3>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto text-sm">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Cédula (10 dígitos)</label>
              <input
                name="cedula"
                required
                maxLength={10}
                value={form.cedula}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-brand-blush"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Correo Institucional</label>
              <input
                name="email"
                type="email"
                required
                value={form.email}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-brand-blush"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nombres</label>
              <input
                name="first_name"
                required
                value={form.first_name}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-brand-blush"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Apellidos</label>
              <input
                name="last_name"
                required
                value={form.last_name}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-brand-blush"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Fecha Nacimiento</label>
              <input
                name="birth_date"
                type="date"
                required
                value={form.birth_date}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-brand-blush"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Teléfono</label>
              <input
                name="phone"
                required
                value={form.phone}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-brand-blush"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Dirección Domiciliaria</label>
              <input
                name="address"
                required
                value={form.address}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-brand-blush"
              />
            </div>

            {/* Cargo / Puesto con botón "+ Nuevo" */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-600">Cargo / Puesto</label>
                <button
                  type="button"
                  onClick={() => setCreatingPosition((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-800 bg-brand-sky/30 hover:bg-brand-sky/50 px-2 py-0.5 rounded-md transition cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  {creatingPosition ? 'Cancelar' : 'Nuevo cargo'}
                </button>
              </div>

              {creatingPosition ? (
                <div className="p-2.5 rounded-xl bg-brand-cream/70 border border-brand-blush space-y-2">
                  <select
                    value={newPosDeptId}
                    onChange={(e) => setNewPosDeptId(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-brand-blush bg-white text-xs"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        Depto: {d.name}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="Nombre del nuevo cargo..."
                      value={newPosTitle}
                      onChange={(e) => setNewPosTitle(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-brand-blush bg-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleCreatePosition}
                      disabled={savingPos || !newPosTitle.trim()}
                      className="px-2.5 py-1.5 rounded-lg bg-brand-coral text-slate-900 font-bold text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      {savingPos ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              ) : (
                <select
                  name="position_id"
                  required
                  value={form.position_id}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl border border-brand-blush bg-white text-slate-900"
                >
                  <option value="" disabled>
                    Selecciona un cargo...
                  </option>
                  {positions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} {p.department_name ? `(${p.department_name})` : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Tipo de Contrato</label>
              <select
                name="contract_type_id"
                required
                value={form.contract_type_id}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-brand-blush bg-white text-slate-900"
              >
                <option value="" disabled>
                  Selecciona un contrato...
                </option>
                {contractTypes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Sueldo Base (Mínimo SBU ${sbu})
              </label>
              <input
                name="base_salary"
                type="number"
                step="0.01"
                min={sbu}
                required
                value={form.base_salary}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-brand-blush"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-2 border-t border-slate-100 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="decimo_tercero_mensualizado"
                checked={form.decimo_tercero_mensualizado}
                onChange={handleChange}
              />
              Mensualizar Décimo 3ro
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="decimo_cuarto_mensualizado"
                checked={form.decimo_cuarto_mensualizado}
                onChange={handleChange}
              />
              Mensualizar Décimo 4to
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="fondos_reserva_mensualizado"
                checked={form.fondos_reserva_mensualizado}
                onChange={handleChange}
              />
              Mensualizar Fondos Reserva
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-brand-coral hover:bg-[#e59277] text-slate-900 font-semibold text-xs shadow-xs cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Guardar Colaborador
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}