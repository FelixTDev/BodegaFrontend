import React, { useEffect, useRef } from "react";
import { 
  Search, 
  ChevronRight, 
  AlertCircle, 
  X, 
  Info,
  Loader2 
} from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/shared/utils/utils";

// --- BREADCRUMBS ---
interface BreadcrumbItem {
  label: string;
  to?: string;
}

export const Breadcrumbs: React.FC<{ items: BreadcrumbItem[] }> = ({ items }) => {
  return (
    <nav className="flex items-center space-x-1.5 text-xs text-stone-500 font-medium mb-3">
      <Link to="/" className="hover:text-stone-900 transition-colors">
        Inicio
      </Link>
      {items.map((item, idx) => (
        <React.Fragment key={idx}>
          <ChevronRight className="h-3 w-3 text-stone-400" />
          {item.to ? (
            <Link to={item.to} className="hover:text-stone-900 transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="text-stone-800 font-semibold">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

// --- PAGE HEADER ---
interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, description, actions }) => {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-stone-200/80 pb-5 mb-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-stone-950">{title}</h1>
        {description && (
          <p className="text-sm text-stone-500 max-w-2xl">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {actions}
        </div>
      )}
    </div>
  );
};

// --- STAT CARD & METRIC CARD ---
interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  description?: string;
  trend?: {
    value: string;
    positive: boolean;
  };
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  description,
  trend,
  className,
}) => {
  return (
    <div className={cn(
      "rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm transition-all hover:shadow-md hover:border-stone-300",
      className
    )}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold tracking-wide text-stone-500 uppercase">{title}</span>
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-stone-50 text-stone-800 border border-stone-100">
          {icon}
        </div>
      </div>
      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-3xl font-bold tracking-tight text-stone-950">{value}</span>
        {trend && (
          <span className={cn(
            "text-xs font-semibold px-2 py-0.5 rounded-full inline-flex items-center",
            trend.positive 
              ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
              : "bg-rose-50 text-rose-700 border border-rose-100"
          )}>
            {trend.value}
          </span>
        )}
      </div>
      {description && (
        <p className="mt-2 text-xs text-stone-500 font-medium">{description}</p>
      )}
    </div>
  );
};

// --- STATUS BADGE ---
interface StatusBadgeProps {
  status: string;
  type?: "default" | "success" | "warning" | "danger" | "info";
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  type = "default",
  className,
}) => {
  const styles = {
    default: "bg-stone-50 text-stone-700 border-stone-200/80",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    warning: "bg-amber-50 text-amber-700 border-amber-200/80",
    danger: "bg-rose-50 text-rose-700 border-rose-200/80",
    info: "bg-sky-50 text-sky-700 border-sky-200/80",
  };

  return (
    <span className={cn(
      "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider",
      styles[type],
      className
    )}>
      {status}
    </span>
  );
};

// --- EMPTY STATE ---
interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  action,
  className,
}) => {
  return (
    <div className={cn(
      "flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-stone-50/50 p-8 text-center",
      className
    )}>
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm border border-stone-200/80 mb-4">
        <Info className="h-6 w-6 text-stone-400" />
      </div>
      <h3 className="text-base font-bold text-stone-900">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-stone-500 font-medium">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
};

// --- LOADING STATE ---
export const LoadingState: React.FC<{ message?: string; className?: string }> = ({
  message = "Cargando datos...",
  className,
}) => {
  return (
    <div className={cn(
      "flex min-h-[300px] flex-col items-center justify-center p-8 text-center",
      className
    )}>
      <Loader2 className="h-8 w-8 animate-spin text-amber-600 mb-3" />
      <p className="text-sm font-semibold text-stone-600">{message}</p>
    </div>
  );
};

// --- ERROR STATE ---
interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = "Ha ocurrido un error",
  message,
  onRetry,
  className,
}) => {
  return (
    <div className={cn(
      "flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-rose-100 bg-rose-50/40 p-8 text-center",
      className
    )}>
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 mb-4">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold text-stone-900">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-rose-600/90 font-medium leading-relaxed">
        {message}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          type="button"
          className="mt-5 rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800 transition"
        >
          Reintentar operación
        </button>
      )}
    </div>
  );
};

// --- SEARCH & FILTER BAR ---
interface SearchInputProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = "Buscar...",
  className,
}) => {
  return (
    <div className={cn("relative w-full max-w-sm", className)}>
      <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full rounded-xl border border-stone-300 bg-white pl-10 pr-4 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100 placeholder:text-stone-400"
        placeholder={placeholder}
      />
    </div>
  );
};

// --- CONFIRM DIALOG (HTML5 Native Dialog implementation) ---
interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning" | "default";
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "default",
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else {
      if (dialog.open) {
        dialog.close();
      }
    }
  }, [isOpen]);

  const confirmBtnStyles = {
    default: "bg-stone-900 text-white hover:bg-stone-800",
    warning: "bg-amber-600 text-white hover:bg-amber-700",
    danger: "bg-rose-600 text-white hover:bg-rose-700",
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xl max-w-md w-full backdrop:bg-stone-950/40 backdrop:backdrop-blur-xs outline-none"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-stone-900">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 hover:bg-stone-100 text-stone-500 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="text-sm text-stone-600 font-medium leading-relaxed">
          {description}
        </p>
        <div className="flex items-center justify-end gap-3.5 mt-2">
          <button
            onClick={onClose}
            type="button"
            className="rounded-xl border border-stone-300 bg-white px-4.5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50 transition"
          >
            {cancelLabel}
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            type="button"
            className={cn(
              "rounded-xl px-4.5 py-2.5 text-sm font-semibold transition",
              confirmBtnStyles[variant]
            )}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
};

// --- FORM MODAL ---
interface FormModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}

export const FormModal: React.FC<FormModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else {
      if (dialog.open) {
        dialog.close();
      }
    }
  }, [isOpen]);

  const sizes = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className={cn(
        "rounded-2xl border border-stone-200 bg-white p-6 shadow-xl w-full backdrop:bg-stone-950/40 backdrop:backdrop-blur-xs outline-none",
        sizes[size]
      )}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-stone-150 pb-3">
          <h3 className="text-lg font-bold text-stone-955 tracking-tight">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 hover:bg-stone-100 text-stone-500 transition"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto px-0.5 py-1">
          {children}
        </div>
      </div>
    </dialog>
  );
};
