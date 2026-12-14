import { useEffect, useState } from 'react';
import {
  ShieldAlert,
  Users,
  UserPlus,
  Briefcase,
  FileCheck2,
  Trash2,
  Key,
  Loader2,
  CheckCircle2,
  Search,
  X,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const ROLE_BADGES = {
  admin: { label: 'Administrador', style: 'bg-slate-900 text-brand-coral' },
  hr_manager: { label: 'Talento Humano (RRHH)', style: 'bg-brand-cream text-slate-900 border border-brand-blush' },
  finance_auditor: { label: 'Auditor Finanzas', style: 'bg-brand-sky/35 text-slate-900' },
  employee: { label: 'Trabajador (ESS)', style: 'bg-slate-100 text-slate-700' },
};

export default function AdminDashboardPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  // Modal Nuevo Usuario
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'hr_manager',
  });
  const [savingUser, setSavingUser] = useState(false);
  const [formError, setFormError] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data.data || []);
      setMetrics(data.metrics || null);
    } catch (err) {
      alert(err.response?.data?.message || 'Error al cargar el panel de administración.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setSavingUser(true);
    setFormError('');
    try {
      await api.post('/admin/users', newUser);
      setShowCreateModal(false);
      setNewUser({ name: '', email: '', password: '', role: 'hr_manager' });
      notify('Nueva cuenta de usuario creada correctamente.');
      fetchAdminData();
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      setFormError(firstErr || err.response?.data?.message || 'Error al crear el usuario.');
    } finally {
      setSavingUser(false);
    }
  };

  const handleRoleChange = async (targetUser, newRole) => {
    if (targetUser.role === newRole) return;
    try {
      await api.put(`/admin/users/${targetUser.id}`, { role: newRole });
      notify(`Rol de ${targetUser.name} actualizado.`);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'No se pudo cambiar el rol.');
    }
  };

  const handleResetPassword = async (targetUser) => {
    const newPass = window.prompt(
      `Escribe la nueva contraseña (mínimo 8 caracteres) para ${targetUser.email}:`
    );
    if (!newPass) return;
    if (newPass.length < 8) {
      alert('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    try {
      await api.put(`/admin/users/${targetUser.id}`, { password: newPass });
      notify(`Contraseña restablecida para ${targetUser.email}.`);
    } catch (err) {
      alert(err.response?.data?.message || 'No se pudo actualizar la contraseña.');
    }
  };

  const handleDeleteUser = async (targetUser) => {
    const confirmed = window.confirm(
      `¿Eliminar definitivamente el acceso al sistema de ${targetUser.name} (${targetUser.email})?`
    );
    if (!confirmed) return;
    try {
      await api.delete(`/admin/users/${targetUser.id}`);
      notify(`Cuenta ${targetUser.email} eliminada.`);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'No se pudo eliminar el usuario.');
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter ? u.role === roleFilter : true;
    const term = search.toLowerCase();
    const matchesSearch =
      !term || u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term);
    return matchesRole && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-medium shadow-lg border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-brand-coral shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Cabecera Ejecutiva */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-brand-coral/20 text-brand-coral border border-brand-coral/30 mb-2">
            <ShieldAlert className="w-3.5 h-3.5" />
            Panel Exclusivo de Administración
          </span>
          <h1 className="text-xl sm:text-2xl font-bold">
            Control de Accesos y Resumen del Sistema
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Administra credenciales, privilegios RBAC y supervisa los indicadores globales de NominaPlus.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-coral hover:bg-[#e59277] text-slate-900 font-bold text-xs sm:text-sm shadow-xs transition cursor-pointer shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          Crear Usuario
        </button>
      </div>

      {/* Tarjetas KPI del Dashboard */}
      {metrics && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-brand-blush/70 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase">Cuentas Registradas</span>
              <Users className="w-4 h-4 text-brand-coral" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{metrics.total_users}</p>
            <p className="text-[11px] text-slate-500 mt-1">
              {metrics.users_by_role?.hr_manager || 0} RRHH • {metrics.users_by_role?.finance_auditor || 0} Finanzas
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-brand-blush/70 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase">Colaboradores Activos</span>
              <Briefcase className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{metrics.active_employees}</p>
            <p className="text-[11px] text-slate-500 mt-1">
              {metrics.inactive_employees} inactivos en archivo
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-brand-blush/70 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase">Portales Trabajador</span>
              <Users className="w-4 h-4 text-brand-sky" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900">
              {metrics.users_by_role?.employee || 0}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Cuentas autoservicio (ESS)</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-brand-blush/70 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase">Nóminas Procesadas</span>
              <FileCheck2 className="w-4 h-4 text-brand-coral" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{metrics.payrolls_count}</p>
            <p className="text-[11px] text-slate-500 mt-1">Periodos registrados en BD</p>
          </div>
        </div>
      )}

      {/* Tabla de Gestión de Usuarios */}
      <div className="bg-white rounded-2xl border border-brand-blush/70 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 bg-brand-cream/50 border-b border-brand-blush/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar usuario por nombre o correo..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-brand-blush text-sm text-slate-900"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-white border border-brand-blush text-xs sm:text-sm font-medium text-slate-700"
          >
            <option value="">Todos los roles ({users.length})</option>
            <option value="admin">Administradores</option>
            <option value="hr_manager">Talento Humano (RRHH)</option>
            <option value="finance_auditor">Finanzas</option>
            <option value="employee">Trabajadores</option>
          </select>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-500">
            <Loader2 className="w-7 h-7 animate-spin text-brand-coral mx-auto mb-2" />
            <p className="text-xs">Cargando directorio de cuentas...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500 bg-[#FAF7F6]">
                  <th className="py-3.5 px-5">Usuario</th>
                  <th className="py-3.5 px-5">Rol Asignado</th>
                  <th className="py-3.5 px-5">Alta en Sistema</th>
                  <th className="py-3.5 px-5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredUsers.map((u) => {
                  const badge = ROLE_BADGES[u.role] || ROLE_BADGES.employee;
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id} className="hover:bg-brand-cream/25 transition">
                      <td className="py-3.5 px-5">
                        <p className="font-bold text-slate-900">
                          {u.name}{' '}
                          {isSelf && (
                            <span className="ml-1.5 text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                              Tú
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>

                      <td className="py-3.5 px-5">
                        <select
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) => handleRoleChange(u, e.target.value)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-80 ${badge.style}`}
                        >
                          <option value="admin">Administrador</option>
                          <option value="hr_manager">Talento Humano (RRHH)</option>
                          <option value="finance_auditor">Auditor Finanzas</option>
                          <option value="employee">Trabajador (ESS)</option>
                        </select>
                      </td>

                      <td className="py-3.5 px-5 text-xs text-slate-500">
                        {u.created_at ? new Date(u.created_at).toLocaleDateString('es-EC') : '-'}
                      </td>

                      <td className="py-3.5 px-5 text-right space-x-1.5">
                        <button
                          type="button"
                          onClick={() => handleResetPassword(u)}
                          title="Cambiar contraseña"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-sky/25 hover:bg-brand-sky/45 text-slate-900 text-xs font-semibold transition cursor-pointer"
                        >
                          <Key className="w-3.5 h-3.5" />
                          Clave
                        </button>

                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u)}
                            title="Eliminar cuenta"
                            className="inline-flex items-center p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Crear Nueva Cuenta */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-brand-blush shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-brand-cream border-b border-brand-blush flex items-center justify-between">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-brand-coral" />
                Crear Nueva Cuenta de Acceso
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="p-6 space-y-4 text-sm">
              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Nombre Completo</label>
                <input
                  required
                  value={newUser.name}
                  onChange={(e) => setNewUser((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-brand-blush"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Correo Institucional</label>
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-brand-blush"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Rol del Sistema</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser((p) => ({ ...p, role: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-brand-blush bg-white"
                >
                  <option value="hr_manager">Talento Humano (RRHH)</option>
                  <option value="finance_auditor">Auditor Finanzas</option>
                  <option value="admin">Administrador</option>
                  <option value="employee">Trabajador (ESS)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Contraseña Inicial (mínimo 8 caracteres)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newUser.password}
                  onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-brand-blush"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingUser}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-brand-coral hover:bg-[#e59277] text-slate-900 font-bold text-xs shadow-xs cursor-pointer"
                >
                  {savingUser && <Loader2 className="w-4 h-4 animate-spin" />}
                  Crear Usuario
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}