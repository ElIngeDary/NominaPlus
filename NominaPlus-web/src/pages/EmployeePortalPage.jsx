import { useEffect, useState } from 'react';
import {
  FileText,
  Download,
  Calendar,
  DollarSign,
  TrendingUp,
  TrendingDown,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const MONTHS_ES = [
  '',
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const formatMoney = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(value || 0));

export default function EmployeePortalPage() {
  const { user } = useAuth();
  const [payslips, setPayslips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    const fetchPayslips = async () => {
      try {
        const { data } = await api.get('/my-payslips');
        const list = data.data || [];
        setPayslips(list);
        if (list.length > 0) {
          setExpandedId(list[0].id);
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'No se pudieron cargar tus roles de pago. Intenta nuevamente.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPayslips();
  }, []);

  const handleDownloadPdf = async (slip) => {
    setDownloadingId(slip.id);
    try {
      const response = await api.get(`/payroll-details/${slip.id}/pdf`, {
        responseType: 'blob',
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      const period = slip.period || `${slip.year}_${String(slip.month).padStart(2, '0')}`;
      link.href = url;
      link.download = `Rol_Pagos_${period.replace('/', '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('No se pudo descargar el comprobante PDF en este momento.');
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-brand-coral mb-3" />
        <p className="text-sm font-medium">Cargando tus roles de pago...</p>
      </div>
    );
  }

  const latestSlip = payslips[0];

  return (
    <div className="space-y-6">
      {/* Encabezado de bienvenida móvil/escritorio */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-brand-blush/70 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-brand-cream text-slate-800 border border-brand-blush mb-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Autoservicio del Trabajador
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Hola, {user?.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Consulta tu historial de haberes, descuentos IESS y descarga tus comprobantes oficiales.
          </p>
        </div>

        {latestSlip && (
          <div className="bg-brand-cream/70 rounded-xl px-4 py-3 border border-brand-blush text-left sm:text-right shrink-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              Último Líquido Recibido
            </p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
              {formatMoney(latestSlip.net_salary)}
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {!error && payslips.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-brand-blush/70">
          <FileText className="w-10 h-10 text-brand-coral mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900">Aún no tienes roles aprobados</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Tus comprobantes aparecerán aquí automáticamente una vez que Finanzas apruebe la nómina del mes.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600 px-1">
            Historial de Roles de Pago ({payslips.length})
          </h2>

          {payslips.map((slip) => {
            const isExpanded = expandedId === slip.id;
            const monthLabel = slip.month
              ? `${MONTHS_ES[slip.month]} ${slip.year}`
              : slip.period || `Rol #${slip.id}`;

            return (
              <div
                key={slip.id}
                className="bg-white rounded-2xl border border-brand-blush/80 shadow-xs overflow-hidden transition"
              >
                {/* Cabecera de la tarjeta (táctil en móvil) */}
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : slip.id)}
                    className="flex items-center justify-between sm:justify-start gap-3 text-left flex-1 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-brand-sky/25 flex items-center justify-center shrink-0">
                        <Calendar className="w-5 h-5 text-slate-800" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-base">
                          {monthLabel}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {slip.snapshot_position_title || 'Cargo registrado'} •{' '}
                          <span className="uppercase font-medium text-emerald-700">
                            {slip.payroll_status || 'Aprobado'}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="sm:hidden text-slate-400">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </button>

                  {/* Resumen rápido y botón PDF */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    <div className="text-left sm:text-right">
                      <span className="block text-[11px] text-slate-500">Neto a recibir</span>
                      <span className="text-base sm:text-lg font-extrabold text-slate-900">
                        {formatMoney(slip.net_salary)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDownloadPdf(slip)}
                      disabled={downloadingId === slip.id}
                      className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-brand-sky hover:bg-[#6fb5dc] active:scale-[0.98] text-slate-900 font-semibold text-xs sm:text-sm shadow-xs transition cursor-pointer disabled:opacity-60"
                    >
                      {downloadingId === slip.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                      <span>PDF</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : slip.id)}
                      className="hidden sm:inline-flex p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                      aria-label="Ver desglose"
                    >
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Desglose financiero expandible */}
                {isExpanded && (
                  <div className="px-4 sm:px-6 pb-5 pt-3 bg-[#FAF7F6] border-t border-brand-blush/50 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Columna Ingresos */}
                    <div className="bg-white rounded-xl p-4 border border-brand-blush/50 space-y-2.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4" />
                        Ingresos y Beneficios Pagados
                      </h4>
                      <div className="space-y-1.5 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-600">Sueldo Base Nominal</span>
                          <span className="font-semibold">{formatMoney(slip.snapshot_base_salary)}</span>
                        </div>
                        {Number(slip.overtime_50_amount) > 0 && (
                          <div className="flex justify-between">
                            <span className="text-slate-600">
                              Horas Suplementarias 50% ({slip.overtime_50_hours}h)
                            </span>
                            <span className="font-semibold">{formatMoney(slip.overtime_50_amount)}</span>
                          </div>
                        )}
                        {Number(slip.overtime_100_amount) > 0 && (
                          <div className="flex justify-between">
                            <span className="text-slate-600">
                              Horas Extraordinarias 100% ({slip.overtime_100_hours}h)
                            </span>
                            <span className="font-semibold">{formatMoney(slip.overtime_100_amount)}</span>
                          </div>
                        )}
                        {Number(slip.bonuses_amount) > 0 && (
                          <div className="flex justify-between">
                            <span className="text-slate-600">Bonificaciones Imponibles</span>
                            <span className="font-semibold">{formatMoney(slip.bonuses_amount)}</span>
                          </div>
                        )}
                        {slip.decimo_tercero_paid_monthly && Number(slip.decimo_tercero_amount) > 0 && (
                          <div className="flex justify-between">
                            <span className="text-slate-600">Décimo Tercer Sueldo (Mensual)</span>
                            <span className="font-semibold">{formatMoney(slip.decimo_tercero_amount)}</span>
                          </div>
                        )}
                        {slip.decimo_cuarto_paid_monthly && Number(slip.decimo_cuarto_amount) > 0 && (
                          <div className="flex justify-between">
                            <span className="text-slate-600">Décimo Cuarto Sueldo (Mensual)</span>
                            <span className="font-semibold">{formatMoney(slip.decimo_cuarto_amount)}</span>
                          </div>
                        )}
                        {slip.reserve_fund_paid_monthly && Number(slip.reserve_fund_amount) > 0 && (
                          <div className="flex justify-between">
                            <span className="text-slate-600">Fondos de Reserva (8.33%)</span>
                            <span className="font-semibold">{formatMoney(slip.reserve_fund_amount)}</span>
                          </div>
                        )}
                        <div className="pt-2 border-t border-slate-100 flex justify-between font-bold text-slate-900">
                          <span>Total Ingresos</span>
                          <span>{formatMoney(slip.total_income)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Columna Descuentos y Provisiones */}
                    <div className="bg-white rounded-xl p-4 border border-brand-blush/50 flex flex-col justify-between space-y-3">
                      <div className="space-y-2.5">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
                          <TrendingDown className="w-4 h-4" />
                          Deducciones de Ley
                        </h4>
                        <div className="space-y-1.5 text-sm">
                          <div className="flex justify-between">
                            <span className="text-slate-600">
                              Aporte Personal IESS ({(Number(slip.iess_personal_rate_applied || 0.0945) * 100).toFixed(2)}%)
                            </span>
                            <span className="font-semibold text-rose-700">
                              -{formatMoney(slip.iess_personal_amount)}
                            </span>
                          </div>
                          {Number(slip.other_deductions_amount) > 0 && (
                            <div className="flex justify-between">
                              <span className="text-slate-600">Otros Descuentos / Anticipos</span>
                              <span className="font-semibold text-rose-700">
                                -{formatMoney(slip.other_deductions_amount)}
                              </span>
                            </div>
                          )}
                          <div className="pt-2 border-t border-slate-100 flex justify-between font-bold text-slate-900">
                            <span>Total Descuentos</span>
                            <span className="text-rose-700">-{formatMoney(slip.total_deductions)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-brand-cream/60 border border-brand-blush/60 flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                          <DollarSign className="w-4 h-4 text-brand-coral" />
                          Líquido Transferido
                        </span>
                        <span className="text-base font-extrabold text-slate-900">
                          {formatMoney(slip.net_salary)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}