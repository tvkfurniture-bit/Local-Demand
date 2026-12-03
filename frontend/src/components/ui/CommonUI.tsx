import React, { useEffect } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Inbox,
  Info,
  Loader2,
  X,
  AlertTriangle
} from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap';

  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 shadow-xs',
    secondary: 'bg-slate-900 text-white hover:bg-slate-800 shadow-xs',
    outline: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 shadow-xs',
    ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-base'
  };

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
};

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
}> = ({ children, className = '', padded = true }) => (
  <div
    className={`bg-white border border-slate-200 rounded-xl shadow-xs ${
      padded ? 'p-5 sm:p-6' : ''
    } ${className}`}
  >
    {children}
  </div>
);

export type BadgeTone = 'neutral' | 'blue' | 'emerald' | 'amber' | 'rose';

export const Badge: React.FC<{
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}> = ({ tone = 'neutral', children, className = '' }) => {
  const tones: Record<BadgeTone, string> = {
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    rose: 'bg-rose-50 text-rose-700 border-rose-200'
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = String(status || '');
  let tone: BadgeTone = 'neutral';
  if (
    ['Verified', 'Active', 'Supply_Available', 'Confirmed_Completed', 'Paid', 'Resolved'].includes(s)
  ) {
    tone = 'emerald';
  } else if (
    ['Unmet', 'Pending', 'Pending_Quote', 'Pending_Approval', 'Open', 'Unpaid', 'In_Review'].includes(s)
  ) {
    tone = 'amber';
  } else if (['Recruiting', 'Quoted', 'Accepted', 'In_Progress', 'Provider_Completed'].includes(s)) {
    tone = 'blue';
  } else if (['Rejected', 'Suspended', 'Expired', 'Disputed', 'Cancelled'].includes(s)) {
    tone = 'rose';
  }
  return <Badge tone={tone}>{s.replace(/_/g, ' ')}</Badge>;
};

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
}> = ({ label, value, subtitle, icon }) => (
  <Card className="flex items-start justify-between gap-3">
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums truncate">{value}</p>
      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </div>
    {icon && (
      <div className="shrink-0 p-2.5 rounded-lg bg-blue-50 text-blue-600">{icon}</div>
    )}
  </Card>
);

export const AlertBanner: React.FC<{
  variant?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  message: string;
  onDismiss?: () => void;
}> = ({ variant = 'info', title, message, onDismiss }) => {
  const styles = {
    info: 'bg-blue-50 border-blue-200 text-blue-900',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    warning: 'bg-amber-50 border-amber-200 text-amber-900',
    error: 'bg-rose-50 border-rose-200 text-rose-900'
  };
  const icons = {
    info: <Info className="h-5 w-5 text-blue-600 shrink-0" />,
    success: <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />,
    warning: <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />,
    error: <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
  };

  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border ${styles[variant]}`} role="alert">
      {icons[variant]}
      <div className="flex-1 min-w-0 text-sm">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <p className="break-words">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-current opacity-60 hover:opacity-100 p-1 cursor-pointer"
          aria-label="Dismiss alert"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

export const Modal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}> = ({ isOpen, onClose, title, maxWidthClass = 'max-w-xl', children }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidthClass} bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden flex flex-col max-h-[90vh]`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 truncate pr-4">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export const ConfirmDialog: React.FC<{
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  confirmVariant?: 'primary' | 'danger';
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  confirmVariant = 'primary',
  isLoading = false,
  onConfirm,
  onCancel
}) => (
  <Modal isOpen={isOpen} onClose={onCancel} title={title} maxWidthClass="max-w-md">
    <p className="text-sm text-slate-600 leading-relaxed mb-6">{message}</p>
    <div className="flex justify-end gap-3">
      <Button variant="outline" onClick={onCancel} disabled={isLoading}>
        Cancel
      </Button>
      <Button variant={confirmVariant} onClick={onConfirm} isLoading={isLoading}>
        {confirmLabel}
      </Button>
    </div>
  </Modal>
);

export const LoadingSkeleton: React.FC<{ lines?: number }> = ({ lines = 3 }) => (
  <div className="space-y-3 animate-pulse">
    {Array.from({ length: lines }).map((_, idx) => (
      <div key={idx} className="h-4 bg-slate-200 rounded-md w-full last:w-2/3" />
    ))}
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="text-center py-12 px-4 border border-dashed border-slate-300 rounded-xl bg-slate-50/70">
    <div className="mx-auto h-11 w-11 rounded-full bg-slate-200/70 text-slate-500 flex items-center justify-center mb-3">
      <Inbox className="h-5 w-5" />
    </div>
    <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
    <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export interface TableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  emptyTitle = 'No records found',
  emptyDescription = 'Items will appear here once created.'
}: {
  columns: TableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="table-scroll-container overflow-x-auto border border-slate-200 rounded-xl bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600 whitespace-nowrap ${
                  col.className || ''
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white">
          {data.map((row) => (
            <tr key={rowKey(row)} className="hover:bg-slate-50/80 transition-colors">
              {columns.map((col) => (
                <td key={col.key} className={`px-4 py-3 text-slate-700 align-top ${col.className || ''}`}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const ToastBanner: React.FC<{
  toast: { id: number; type: 'success' | 'error' | 'info'; message: string } | null;
  onDismiss: () => void;
}> = ({ toast, onDismiss }) => {
  if (!toast) return null;
  const variant = toast.type === 'error' ? 'error' : toast.type === 'success' ? 'success' : 'info';
  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm w-[calc(100%-2rem)] shadow-lg">
      <AlertBanner variant={variant} message={toast.message} onDismiss={onDismiss} />
    </div>
  );
};
