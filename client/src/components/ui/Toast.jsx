import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ type = 'info', message, title, duration = 4000 }) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message, title }]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = {
    success: (msg, title) => addToast({ type: 'success', message: msg, title }),
    error: (msg, title) => addToast({ type: 'error', message: msg, title }),
    info: (msg, title) => addToast({ type: 'info', message: msg, title }),
    warning: (msg, title) => addToast({ type: 'warning', message: msg, title })
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col space-y-2 pointer-events-none max-w-sm w-full px-4"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-autorounded-xlp-3.5shadow-lgbordertext-smflexitems-startgap-3transition-allduration-200${t.type==='success'?'bg-emerald-50border-emerald-200text-[#0F172A]':t.type==='error'?'bg-rose-50border-rose-200text-[#0F172A]':t.type==='warning'?'bg-amber-50border-amber-200text-[#0F172A]':'bg-whiteborder-slate-200text-slate-800'}`}
          >
            {t.type === 'success' && <CheckCircle2 className="w-5 h-5 text-charcoal shrink-0 mt-0.5" />}
            {t.type === 'error' && <AlertCircle className="w-5 h-5 text-charcoal shrink-0 mt-0.5" />}
            {t.type === 'warning' && <AlertCircle className="w-5 h-5 text-charcoal shrink-0 mt-0.5" />}
            {t.type === 'info' && <Info className="w-5 h-5 text-charcoal shrink-0 mt-0.5" />}

            <div className="flex-1 min-w-0">
              {t.title && <h4 className="font-semibold text-xs leading-4 mb-0.5">{t.title}</h4>}
              <p className="text-xs leading-5 break-words">{t.message}</p>
            </div>

            <button
              onClick={() => removeToast(t.id)}
              className="text-slate-400 hover:text-slate-600 p-0.5 rounded-lg transition-colors cursor-pointer"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    // Fallback if rendered outside ToastProvider
    return {
      success: (m) => console.log('[Toast Success]:', m),
      error: (m) => console.error('[Toast Error]:', m),
      info: (m) => console.log('[Toast Info]:', m),
      warning: (m) => console.warn('[Toast Warning]:', m)
    };
  }
  return ctx;
};



