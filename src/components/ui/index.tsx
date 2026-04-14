// src/components/ui/index.tsx
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle, Inbox, Loader2 } from 'lucide-react';
import type { Toast } from '../../types';

// ── Toast ──────────────────────────────────────────────
const toastIcons = {
  success: <CheckCircle size={16} />,
  error: <AlertCircle size={16} />,
  warning: <AlertTriangle size={16} />,
  info: <Info size={16} />,
};

interface ToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  return (
    <div className="toast-container">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div
            key={t.id}
            className={`toast ${t.type}`}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          >
            <span style={{ color: `var(--${t.type === 'error' ? 'danger' : t.type})`, flexShrink: 0 }}>
              {toastIcons[t.type]}
            </span>
            <span style={{ flex: 1 }}>{t.message}</span>
            <button
              onClick={() => onRemove(t.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', flexShrink: 0, display: 'flex' }}
            >
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// ── Spinner ──────────────────────────────────────────────
export function Spinner({ large = false }: { large?: boolean }) {
  return <div className={`spinner${large ? ' spinner-lg' : ''}`} />;
}

export function LoadingCenter() {
  return (
    <div className="loading-center">
      <Spinner large />
    </div>
  );
}

// ── Empty State ──────────────────────────────────────────
interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon || <Inbox size={24} />}</div>
      <div className="empty-state-title">{title}</div>
      {description && <p className="empty-state-desc">{description}</p>}
      {action}
    </div>
  );
}

// ── Badge ──────────────────────────────────────────────
interface BadgeProps {
  status: string;
  children?: React.ReactNode;
}

export function Badge({ status, children }: BadgeProps) {
  return (
    <span className={`badge ${status.toLowerCase()}`}>
      <span className="badge-dot" style={{ background: 'currentColor', borderRadius: '50%', width: 5, height: 5, display: 'inline-block' }} />
      {children || status}
    </span>
  );
}

// ── Modal ──────────────────────────────────────────────
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: number;
}

export function Modal({ open, onClose, title, children, footer, maxWidth = 560 }: ModalProps) {
  React.useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          <motion.div
            className="modal"
            style={{ maxWidth }}
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          >
            <div className="modal-header">
              <span className="modal-title">{title}</span>
              <button className="icon-btn" onClick={onClose}><X size={16} /></button>
            </div>
            <div className="modal-body">{children}</div>
            {footer && <div className="modal-footer">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Confirm Dialog ─────────────────────────────────────
interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  variant?: 'danger' | 'warning' | 'success';
  loading?: boolean;
}

export function ConfirmDialog({
  open, onClose, onConfirm, title, message,
  confirmLabel = 'Confirm', variant = 'danger', loading = false
}: ConfirmDialogProps) {
  const iconMap = {
    danger: { icon: '⚠️', color: 'var(--danger-bg)' },
    warning: { icon: '⚡', color: 'var(--warning-bg)' },
    success: { icon: '✓', color: 'var(--success-bg)' },
  };
  const v = iconMap[variant];
  const btnClass = variant === 'success' ? 'btn-success' : variant === 'warning' ? 'btn-warning' : 'btn-danger';

  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth={400}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
          <button className={`btn ${btnClass}`} onClick={onConfirm} disabled={loading}>
            {loading && <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} />}
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="confirm-dialog-content">
        <div className="confirm-icon" style={{ background: v.color }}>{v.icon}</div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>{message}</p>
      </div>
    </Modal>
  );
}

// ── Skeleton ───────────────────────────────────────────
export function SkeletonRow({ cols = 5 }: { cols?: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i}>
          <div className="skeleton" style={{ height: 16, borderRadius: 4, width: i === 0 ? '80%' : '60%' }} />
        </td>
      ))}
    </tr>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="stat-card">
      <div className="skeleton" style={{ width: 40, height: 40, borderRadius: 10, marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 28, width: '60%', marginBottom: 8 }} />
      <div className="skeleton" style={{ height: 14, width: '40%' }} />
    </div>
  );
}
