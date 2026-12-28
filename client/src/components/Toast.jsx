import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Toast() {
  const { toast, dismissToast } = useApp();
  if (!toast) return null;

  const styles = {
    success: {
      border: 'border-emerald-500/40 bg-emerald-950/90 text-emerald-100',
      icon: <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />,
    },
    error: {
      border: 'border-rose-500/40 bg-rose-950/90 text-rose-100',
      icon: <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />,
    },
    info: {
      border: 'border-sky-500/40 bg-sky-950/90 text-sky-100',
      icon: <Info className="h-4 w-4 text-sky-400 shrink-0" />,
    },
  };

  const active = styles[toast.type] || styles.success;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-in fade-in slide-in-from-bottom-2">
      <div
        className={`flex items-center gap-3 rounded-xl border px-4 py-3 shadow-2xl backdrop-blur ${active.border}`}
      >
        {active.icon}
        <p className="text-sm font-medium leading-snug">{toast.message}</p>
        <button
          onClick={dismissToast}
          className="ml-auto rounded p-0.5 text-slate-400 transition hover:text-white"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
