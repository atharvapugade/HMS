'use client';

import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useHmsStore } from '@/lib/store/hmsStore';
import { cn } from '@/lib/utils/cn';

export function ToastContainer() {
  const toasts = useHmsStore((s) => s.toasts);
  const removeToast = useHmsStore((s) => s.removeToast);

  if (toasts.length === 0) return null;

  const styles = {
    success: {
      wrap: 'bg-white border-[#A7F3D0] text-[#0F172A]',
      icon: <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />,
    },
    error: {
      wrap: 'bg-white border-[#FECACA] text-[#0F172A]',
      icon: <AlertCircle className="h-4 w-4 text-[#DC2626] shrink-0" />,
    },
    warning: {
      wrap: 'bg-white border-[#FDE68A] text-[#0F172A]',
      icon: <AlertTriangle className="h-4 w-4 text-[#D97706] shrink-0" />,
    },
    info: {
      wrap: 'bg-white border-[#BAE6FD] text-[#0F172A]',
      icon: <Info className="h-4 w-4 text-[#0284C7] shrink-0" />,
    },
  };

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none no-print"
    >
      {toasts.map((toast) => {
        const s = styles[toast.variant];
        return (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto flex items-start gap-3 p-3.5 rounded-[12px] border shadow-lg transition-all duration-150',
              s.wrap
            )}
          >
            <div className="mt-0.5">{s.icon}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#64748B]">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#94A3B8] hover:text-[#0F172A] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
