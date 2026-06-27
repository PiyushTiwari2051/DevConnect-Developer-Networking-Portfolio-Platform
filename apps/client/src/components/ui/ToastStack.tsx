import { useToast } from '../../hooks/useToast';
import { cn } from '../../utils/cn';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

export function ToastStack() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        const isInfo = toast.type === 'info';

        return (
          <div
            key={toast.id}
            className={cn(
              "flex items-center gap-3 p-4 rounded-xl border bg-white shadow-lg animate-slide-in pointer-events-auto transition-all duration-300",
              isSuccess && "border-l-4 border-l-success border-slate-200",
              isError && "border-l-4 border-l-danger border-slate-200",
              isInfo && "border-l-4 border-l-accent border-slate-200"
            )}
          >
            {isSuccess && <CheckCircle className="h-5 w-5 text-success shrink-0" />}
            {isError && <AlertCircle className="h-5 w-5 text-danger shrink-0" />}
            {isInfo && <Info className="h-5 w-5 text-accent shrink-0" />}
            
            <p className="text-sm font-semibold text-ink leading-tight">{toast.message}</p>

            <button
              onClick={() => removeToast(toast.id)}
              className="ml-auto p-1 rounded-md text-ink-muted hover:bg-slate-100 hover:text-ink transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
