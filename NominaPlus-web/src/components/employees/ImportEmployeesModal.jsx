import { useState } from 'react';
import { FileSpreadsheet, Loader2, X } from 'lucide-react';
import api from '../../api/axios';

export default function ImportEmployeesModal({ onClose, onSuccess }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [serverErrors, setServerErrors] = useState([]);
  const [message, setMessage] = useState('');

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setServerErrors([]);
    setMessage('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const { data } = await api.post('/employees/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      alert(data.message || 'Importación completada con éxito.');
      onSuccess();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error al procesar el archivo.');
      setServerErrors(err.response?.data?.errors || []);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-brand-blush shadow-xl overflow-hidden">
        <div className="px-6 py-4 bg-brand-cream border-b border-brand-blush flex items-center justify-between">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-brand-coral" />
            Importación Masiva de Empleados
          </h3>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleUpload} className="p-6 space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Sube un archivo <strong>.xlsx</strong> o <strong>.csv</strong> con las columnas:{' '}
            <code className="bg-slate-100 px-1 rounded">
              cedula, nombres, apellidos, fecha_nacimiento, genero, email, telefono, direccion, cargo, contrato, salario_base, fecha_ingreso
            </code>
            . La carga es <strong>atómica</strong>: si una fila falla, no se guarda ninguna.
          </p>

          <input
            type="file"
            accept=".xlsx,.csv"
            required
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-sm text-slate-700 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-sky/30 file:text-slate-900 hover:file:bg-brand-sky/50 cursor-pointer"
          />

          {message && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs space-y-2 max-h-48 overflow-y-auto">
              <p className="font-bold">{message}</p>
              {serverErrors.length > 0 && (
                <ul className="list-disc pl-4 space-y-1">
                  {serverErrors.map((err, i) => (
                    <li key={i}>
                      <strong>Fila {err.row}</strong> ({err.field}): {err.message}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={uploading || !file}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-brand-coral hover:bg-[#e59277] text-slate-900 font-semibold text-xs shadow-xs disabled:opacity-50 cursor-pointer"
            >
              {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
              Procesar Archivo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}