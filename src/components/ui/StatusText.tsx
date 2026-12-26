import React from 'react';
import { CheckCircle2, Clock, FileEdit, Ban, AlertCircle } from 'lucide-react';
import type { InvoiceStatus } from '../../types/matif';

/**
 * Unboxed semantic status typography (zero pill enclosures, color + icon + text).
 */
export function InvoiceStatusLabel({ status }: { status: InvoiceStatus }) {
  const map: Record<InvoiceStatus, { color: string; Icon: typeof CheckCircle2 }> = { 'Fully Paid': { color: 'text-paid', Icon: CheckCircle2 }, 'Partially Paid': { color: 'text-accent', Icon: Clock },
    Outstanding: { color: 'text-pending', Icon: AlertCircle },
    Issued: { color: 'text-ink/80', Icon: Clock },
    Draft: { color: 'text-ink/50', Icon: FileEdit },
    Cancelled: { color: 'text-danger', Icon: Ban },
  };
  const cfg = map[status] || map.Issued;
  const Icon = cfg.Icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${cfg.color}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
}

export function ToastHost({
  message,
  tone,
  onDismiss,
}: {
  message: string;
  tone: 'neutral' | 'success' | 'warning';
  onDismiss: () => void;
}) {
  const accent =
    tone === 'warning' ? 'text-pending' : tone === 'success' ? 'text-paid' : 'text-accent';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] bg-elevated text-ink px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-sm font-medium max-w-[92vw]"
    >
      <CheckCircle2 className={`w-4 h-4 shrink-0 ${accent}`} />
      <span className="truncate">{message}</span>
      <button
        onClick={onDismiss}
        className="text-xs text-ink/55 hover:text-ink whitespace-nowrap shrink-0 ml-1"
      >
        Dismiss
      </button>
    </div>
  );
}
