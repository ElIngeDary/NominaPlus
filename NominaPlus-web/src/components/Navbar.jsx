import { Building2, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLE_LABELS = {
  admin: 'Administrador General',
  hr_manager: 'Talento Humano (RRHH)',
  finance_auditor: 'Auditoría y Finanzas',
  employee: 'Portal del Trabajador',
};

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-brand-blush/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Marca */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand-coral flex items-center justify-center shadow-xs shrink-0">
            <Building2 className="w-5 h-5 text-slate-900" />
          </div>
          <div>
            <span className="font-bold text-slate-900 text-base sm:text-lg tracking-tight">
              NominaPlus
            </span>
            <span className="hidden sm:inline-block ml-2.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-cream text-slate-800 border border-brand-blush">
              {ROLE_LABELS[user?.role] || user?.role}
            </span>
          </div>
        </div>

        {/* Usuario y Logout */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden xs:block">
            <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-tight">
              {user?.name}
            </p>
            <p className="text-[11px] text-slate-500 flex items-center justify-end gap-1">
              <ShieldCheck className="w-3 h-3 text-brand-sky" />
              {user?.email}
            </p>
          </div>

          <button
            onClick={logout}
            title="Cerrar sesión"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-brand-cream hover:bg-brand-blush/70 text-slate-800 border border-brand-blush transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
}