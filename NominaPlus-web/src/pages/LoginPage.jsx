import { useState } from 'react';
import {
  ShieldCheck,
  Mail,
  Lock,
  Loader2,
  AlertCircle,
  Settings,
  ArrowLeft,
  KeyRound,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [adminMode, setAdminMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedUser = await login(email, password);
      if (adminMode && loggedUser?.role !== 'admin') {
        setError('Esta puerta de acceso es exclusiva para cuentas con rol Administrador.');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Credenciales inválidas o error de conexión con NominaPlus API.'
      );
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password');
    setError('');
  };

  const switchMode = (toAdmin) => {
    setAdminMode(toAdmin);
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setError('');
  };

  return (
    <div className="min-h-dvh flex items-center justify-center p-4 bg-gradient-to-br from-brand-cream via-[#FAF7F6] to-brand-sky/30 relative">
      {/* BOTÓN ENGRANAJE FUERA DEL RECUADRO (Esquina superior izquierda) */}
      <button
        type="button"
        onClick={() => switchMode(!adminMode)}
        title={adminMode ? 'Volver al acceso estándar' : 'Consola de Administración del Sistema'}
        aria-label="Acceso Administrador"
        className={`fixed top-4 left-4 z-30 p-2.5 rounded-xl border shadow-xs transition cursor-pointer ${
          adminMode
            ? 'bg-slate-900 text-brand-coral border-slate-800'
            : 'bg-white/85 hover:bg-white text-slate-600 hover:text-slate-900 border-brand-blush/80'
        }`}
      >
        <Settings className={`w-5 h-5 transition-transform duration-300 ${adminMode ? 'rotate-90' : ''}`} />
      </button>

      {/* RECUADRO DE LOGIN */}
      {adminMode ? (
        /* VISTA EXCLUSIVA DE LOGIN ADMINISTRADOR */
        <div className="w-full max-w-md bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-800 overflow-hidden">
          <div className="px-8 pt-8 pb-6 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div className="w-11 h-11 rounded-xl bg-brand-coral/20 border border-brand-coral/40 flex items-center justify-center">
                <KeyRound className="w-6 h-6 text-brand-coral" />
              </div>
              <button
                type="button"
                onClick={() => switchMode(false)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Volver
              </button>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Consola Root — NominaPlus
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Acceso restringido para administración de usuarios y auditoría global.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-950/70 border border-red-800 text-red-200 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Usuario Administrador
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@nominaplus.ec"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-coral"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Clave Maestra
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-coral"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-brand-coral hover:bg-[#e59277] text-slate-900 font-bold text-sm shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Verificando privilegios...' : 'Ingresar como Administrador'}
            </button>
          </form>
        </div>
      ) : (
        /* VISTA ESTÁNDAR DE LOGIN (3 Roles Operativos) */
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-brand-blush/80 overflow-hidden">
          <div className="px-8 pt-8 pb-6 bg-brand-cream/70 border-b border-brand-blush/60 text-center">
            <div className="w-12 h-12 rounded-2xl bg-brand-coral/25 flex items-center justify-center mx-auto mb-3">
              <ShieldCheck className="w-7 h-7 text-brand-coral" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Nomina<span className="text-brand-coral">Plus</span>
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Gestión de Talento Humano y Roles de Pago — Ecuador
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Correo Institucional
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@nominaplus.ec"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-brand-blush text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-coral focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-brand-blush text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-coral focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-brand-coral hover:bg-[#e59277] text-slate-900 font-semibold text-sm shadow-xs transition flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Ingresando...' : 'Iniciar Sesión'}
            </button>

            <div className="pt-4 border-t border-slate-100">
              <p className="text-[11px] font-medium text-slate-400 text-center mb-2.5">
                Accesos (Roles operativos):
              </p>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => quickFill('rrhh@nominaplus.ec')}
                  className="py-1.5 px-2 rounded-lg bg-brand-cream hover:bg-brand-blush/60 text-slate-700 font-medium transition cursor-pointer"
                >
                  RRHH
                </button>
                <button
                  type="button"
                  onClick={() => quickFill('finanzas@nominaplus.ec')}
                  className="py-1.5 px-2 rounded-lg bg-brand-sky/25 hover:bg-brand-sky/45 text-slate-800 font-medium transition cursor-pointer"
                >
                  Finanzas
                </button>
                <button
                  type="button"
                  onClick={() => quickFill('carlos.mendoza@nominaplus.ec')}
                  className="py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition cursor-pointer"
                >
                  Trabajador
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}