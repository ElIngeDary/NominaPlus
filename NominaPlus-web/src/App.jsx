import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import Navbar from './components/Navbar';
import EmployeePortalPage from './pages/EmployeePortalPage';
import EmployeesPage from './pages/EmployeesPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function MainRouter() {
  const { isAuthenticated, user } = useAuth();
  const [adminTab, setAdminTab] = useState('dashboard');

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-dvh flex flex-col bg-[#FAF7F6]">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {user?.role === 'employee' && <EmployeePortalPage />}

        {user?.role === 'hr_manager' && <EmployeesPage />}

        {user?.role === 'admin' && (
          <div className="space-y-5">
            <div className="flex gap-2 bg-white p-1.5 rounded-xl border border-brand-blush/70 w-fit shadow-2xs">
              <button
                type="button"
                onClick={() => setAdminTab('dashboard')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  adminTab === 'dashboard'
                    ? 'bg-slate-900 text-brand-coral'
                    : 'text-slate-600 hover:bg-brand-cream/50'
                }`}
              >
                Dashboard & Usuarios
              </button>
              <button
                type="button"
                onClick={() => setAdminTab('employees')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  adminTab === 'employees'
                    ? 'bg-slate-900 text-brand-coral'
                    : 'text-slate-600 hover:bg-brand-cream/50'
                }`}
              >
                Directorio Talento Humano
              </button>
            </div>

            {adminTab === 'dashboard' ? <AdminDashboardPage /> : <EmployeesPage />}
          </div>
        )}

        {user?.role === 'finance_auditor' && (
          <div className="p-6 rounded-2xl bg-white border border-brand-blush/70 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900">
              Auditoría y Finanzas — {user?.name}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Siguiente paso: construir el módulo de Generación, Novedades y Aprobación de Nómina.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainRouter />
    </AuthProvider>
  );
}