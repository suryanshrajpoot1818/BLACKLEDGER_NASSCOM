import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message?: string;
  timestamp?: string;
}

interface ToastContextType {
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: ToastMessage = {
      ...toast,
      id,
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
    };

    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col space-y-2 pointer-events-none max-w-sm w-full">
        <AnimatePresence>
          {toasts.map((toast) => {
            const isSuccess = toast.type === 'success';
            const isWarning = toast.type === 'warning';
            const isError = toast.type === 'error';

            const borderClass = isSuccess
              ? 'border-accent-lime/60 shadow-lime-glow'
              : isWarning
              ? 'border-accent-orange/60 shadow-orange-glow'
              : isError
              ? 'border-accent-coral/60 shadow-coral-glow'
              : 'border-border';

            const textAccent = isSuccess
              ? 'text-accent-lime'
              : isWarning
              ? 'text-accent-orange'
              : isError
              ? 'text-accent-coral'
              : 'text-text-primary';

            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.9 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className={`pointer-events-auto bg-bg-surface/95 backdrop-blur-md border ${borderClass} p-3.5 rounded-sm shadow-2xl flex items-start space-x-3`}
              >
                <div className="mt-0.5 flex-shrink-0">
                  {isSuccess && <CheckCircle2 className="w-4 h-4 text-accent-lime" />}
                  {isWarning && <AlertTriangle className="w-4 h-4 text-accent-orange" />}
                  {isError && <AlertCircle className="w-4 h-4 text-accent-coral" />}
                  {toast.type === 'info' && <Info className="w-4 h-4 text-text-secondary" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-mono font-bold tracking-wide uppercase ${textAccent}`}>
                      {toast.title}
                    </span>
                    <span className="text-[10px] font-mono text-text-muted ml-2">
                      {toast.timestamp}
                    </span>
                  </div>
                  {toast.message && (
                    <p className="text-xs text-text-secondary mt-0.5 font-mono line-clamp-2">
                      {toast.message}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => removeToast(toast.id)}
                  className="text-text-muted hover:text-text-primary p-0.5 rounded-sm"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
