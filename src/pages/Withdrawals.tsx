// src/pages/Withdrawals.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Wallet, Check, X, CreditCard, Eye } from 'lucide-react';
import {
  fetchWithdrawals,
  approveWithdrawal,
  rejectWithdrawal,
  markWithdrawalPaid
} from '../api';
import type { Withdrawal } from '../types';
import { Badge, SkeletonRow, EmptyState, ConfirmDialog, Modal } from '../components/ui';

interface Props {
  toastFn: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

type StatusFilter = 'all' | 'pending' | 'approved' | 'rejected' | 'paid';

export default function Withdrawals({ toastFn }: Props) {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [detail, setDetail] = useState<Withdrawal | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    withdrawal: Withdrawal;
    action: 'approve' | 'reject' | 'paid';
  } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchWithdrawals();
      setWithdrawals(data.withdrawals);
    } catch (e) {
      toastFn(e instanceof Error ? e.message : 'Failed to load withdrawals', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleAction = async () => {
    if (!confirmAction) return;
    setActionLoading(true);
    const { withdrawal, action } = confirmAction;
    try {
      let data;
      if (action === 'approve') data = await approveWithdrawal(withdrawal._id);
      else if (action === 'reject') data = await rejectWithdrawal(withdrawal._id);
      else data = await markWithdrawalPaid(withdrawal._id);

      setWithdrawals(prev => prev.map(w => w._id === data.withdrawal._id ? data.withdrawal : w));
      const labels = { approve: 'approved', reject: 'rejected', paid: 'marked as paid' };
      toastFn(`Withdrawal for ${withdrawal.userName} ${labels[action]}`, 'success');
      setConfirmAction(null);
    } catch (e) {
      toastFn(e instanceof Error ? e.message : 'Action failed', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = withdrawals.filter(w => filter === 'all' || w.status === filter);

  const counts = {
    all: withdrawals.length,
    pending: withdrawals.filter(w => w.status === 'pending').length,
    approved: withdrawals.filter(w => w.status === 'approved').length,
    rejected: withdrawals.filter(w => w.status === 'rejected').length,
    paid: withdrawals.filter(w => w.status === 'paid').length,
  };

  const totalPending = withdrawals
    .filter(w => w.status === 'pending')
    .reduce((sum, w) => sum + w.finalAmount, 0);

  const fmtINR = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);

  const confirmConfig = {
    approve: { label: 'Approve', variant: 'success' as const, msg: 'This will deduct the amount from the creator\'s available balance.' },
    reject: { label: 'Reject', variant: 'danger' as const, msg: 'The withdrawal will be rejected and the creator will be notified.' },
    paid: { label: 'Mark as Paid', variant: 'success' as const, msg: 'Confirm that you have completed the off-platform payout.' },
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Withdrawals</h1>
          <p className="page-subtitle">Manage creator payout requests</p>
        </div>
        {counts.pending > 0 && (
          <div style={{
            background: 'var(--warning-bg)', color: 'var(--warning)',
            padding: '8px 16px', borderRadius: 10, fontSize: 13, fontWeight: 600
          }}>
            {fmtINR(totalPending)} pending approval
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="filter-tabs">
          {(['all', 'pending', 'approved', 'rejected', 'paid'] as StatusFilter[]).map(s => (
            <button
              key={s}
              className={`filter-tab${filter === s ? ' active' : ''}`}
              onClick={() => setFilter(s)}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
              <span style={{ marginLeft: 6, fontSize: 11, opacity: 0.7 }}>({counts[s]})</span>
            </button>
          ))}
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Creator</th>
              <th>Requested</th>
              <th>Amount</th>
              <th>Fee</th>
              <th>Net Payout</th>
              <th>Method</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} cols={8} />)}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={8}>
                  <EmptyState
                    icon={<Wallet size={24} />}
                    title="No withdrawals found"
                    description={filter !== 'all' ? `No ${filter} withdrawals.` : 'No withdrawal requests yet.'}
                  />
                </td>
              </tr>
            )}
            {!loading && filtered.map((w, i) => (
              <motion.tr key={w._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}>
                <td>
                  <div style={{ fontWeight: 600 }}>{w.userName}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{w.userEmail}</div>
                </td>
                <td style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                  {new Date(w.requestDate).toLocaleDateString()}
                </td>
                <td style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{fmtINR(w.amount)}</td>
                <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {w.feePercent}% ({fmtINR(w.feeAmount)})
                </td>
                <td style={{ fontWeight: 700, color: 'var(--success)', fontFamily: 'var(--font-mono)' }}>
                  {fmtINR(w.finalAmount)}
                </td>
                <td style={{ fontSize: 12 }}>
                  {w.upiId ? (
                    <span style={{ color: 'var(--info)' }}>UPI</span>
                  ) : w.bankAccount ? (
                    <span style={{ color: 'var(--accent)' }}>Bank</span>
                  ) : '—'}
                </td>
                <td><Badge status={w.status} /></td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setDetail(w)} title="View details">
                      <Eye size={14} />
                    </button>
                    {w.status === 'pending' && (
                      <>
                        <button className="btn btn-success btn-sm" onClick={() => setConfirmAction({ withdrawal: w, action: 'approve' })}>
                          <Check size={13} /> Approve
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => setConfirmAction({ withdrawal: w, action: 'reject' })}>
                          <X size={13} /> Reject
                        </button>
                      </>
                    )}
                    {w.status === 'approved' && (
                      <button className="btn btn-info btn-sm" onClick={() => setConfirmAction({ withdrawal: w, action: 'paid' })}>
                        <CreditCard size={13} /> Mark Paid
                      </button>
                    )}
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title="Withdrawal Details"
        footer={<button className="btn btn-secondary" onClick={() => setDetail(null)}>Close</button>}
      >
        {detail && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{detail.userName}</div>
                <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{detail.userEmail}</div>
              </div>
              <Badge status={detail.status} />
            </div>

            <div className="fin-breakdown" style={{ marginBottom: 20 }}>
              <div className="fin-row">
                <span>Requested amount</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{fmtINR(detail.amount)}</span>
              </div>
              <div className="fin-row">
                <span>Platform fee ({detail.feePercent}%)</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--danger)' }}>–{fmtINR(detail.feeAmount)}</span>
              </div>
              <div className="fin-row total">
                <span>Net payout</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--success)' }}>{fmtINR(detail.finalAmount)}</span>
              </div>
            </div>

            <div className="info-row">
              <span className="label">Payment method</span>
              <span className="value">{detail.upiId ? `UPI — ${detail.upiId}` : detail.bankAccount ? 'Bank transfer' : '—'}</span>
            </div>
            {detail.bankAccount && (
              <>
                <div className="info-row">
                  <span className="label">Account number</span>
                  <span className="value text-mono">{detail.bankAccount}</span>
                </div>
                <div className="info-row">
                  <span className="label">IFSC code</span>
                  <span className="value text-mono">{detail.bankIfsc}</span>
                </div>
              </>
            )}
            <div className="info-row">
              <span className="label">Request date</span>
              <span className="value">{new Date(detail.requestDate).toLocaleString()}</span>
            </div>

            {detail.status === 'pending' && (
              <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
                <button className="btn btn-success" onClick={() => { setConfirmAction({ withdrawal: detail, action: 'approve' }); setDetail(null); }}>
                  <Check size={14} /> Approve
                </button>
                <button className="btn btn-danger" onClick={() => { setConfirmAction({ withdrawal: detail, action: 'reject' }); setDetail(null); }}>
                  <X size={14} /> Reject
                </button>
              </div>
            )}
            {detail.status === 'approved' && (
              <div style={{ marginTop: 20 }}>
                <button className="btn btn-info" onClick={() => { setConfirmAction({ withdrawal: detail, action: 'paid' }); setDetail(null); }}>
                  <CreditCard size={14} /> Mark as Paid
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Confirm Dialog */}
      {confirmAction && (
        <ConfirmDialog
          open={!!confirmAction}
          onClose={() => setConfirmAction(null)}
          onConfirm={handleAction}
          title={confirmConfig[confirmAction.action].label}
          message={`${confirmConfig[confirmAction.action].msg}\n\nAmount: ${fmtINR(confirmAction.withdrawal.finalAmount)} for ${confirmAction.withdrawal.userName}`}
          confirmLabel={confirmConfig[confirmAction.action].label}
          variant={confirmConfig[confirmAction.action].variant}
          loading={actionLoading}
        />
      )}
    </div>
  );
}
