import React, { createContext, useCallback, useContext, useRef, useState, ReactNode } from 'react';
import type { ToastType } from '../types';

interface ToastEntry {
  id: number;
  msg: string;
  type: ToastType;
  leaving: boolean;
}

interface ToastContextValue {
  toast: (msg: string, type?: ToastType) => void;
}

const ToastCtx = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const idRef = useRef(0);

  const toast = useCallback((msg: string, type?: ToastType) => {
    const id = ++idRef.current;
    setToasts(t => [...t, { id, msg, type: type || '', leaving: false }]);
    setTimeout(() => {
      setToasts(t => t.map(x => (x.id === id ? { ...x, leaving: true } : x)));
      setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 300);
    }, 2600);
  }, []);

  return (
    <ToastCtx.Provider value={{ toast }}>
      {children}
      <div className="toast-container" aria-live="polite" aria-atomic="false">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type} ${t.leaving ? 'toast-out' : ''}`}>
            <span>{t.type === 'success' ? '✅' : t.type === 'error' ? '⚠️' : 'ℹ️'}</span>
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

