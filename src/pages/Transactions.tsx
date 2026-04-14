// src/pages/Transactions.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ReceiptText, ArrowRight } from 'lucide-react';
import { fetchTransactions } from '../api';
import type { Transaction } from '../types';
import { SkeletonRow, EmptyState } from '../components/ui';

interface Props {
  toastFn: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const LIMIT = 20;

export default function Transactions({ toastFn }: Props) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [skip, setSkip] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchTransactions(LIMIT, skip);
      setTransactions(data.transactions);
      setTotal(data.total ?? data.transactions.length);
    } catch (e) {
      toastFn(e instanceof Error ? e.message : 'Failed to load transactions', 'error');
    } finally {
      setLoading(false);
    }
  }, [skip]);

  useEffect(() => { load(); }, [load]);

  const fmtINR = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);

  const totalPages = Math.ceil(total / LIMIT);
  const currentPage = Math.floor(skip / LIMIT) + 1;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-subtitle">
            {total > 0 ? `${total} transactions total` : 'Platform commerce ledger'}
          </p>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Idea</th>
              <th>Buyer</th>
              <th></th>
              <th>Creator</th>
              <th>Amount</th>
              <th>Commission</th>
              <th>Creator Earning</th>
              <th>Payout</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {loading && Array.from({ length: 10 }).map((_, i) => <SkeletonRow key={i} cols={9} />)}
            {!loading && transactions.length === 0 && (
              <tr>
                <td colSpan={9}>
                  <EmptyState
                    icon={<ReceiptText size={24} />}
                    title="No transactions yet"
                    description="Transactions will appear here when users purchase premium ideas."
                  />
                </td>
              </tr>
            )}
            {!loading && transactions.map((tx, i) => (
              <motion.tr
                key={tx._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.02 }}
              >
                <td>
                  <div style={{ fontWeight: 600, maxWidth: 180 }} className="truncate">
                    {tx.idea?.title ?? '—'}
                  </div>
                  <div className="text-mono" style={{ color: 'var(--text-tertiary)' }}>
                    {tx._id.slice(-8)}
                  </div>
                </td>
                <td>
                  <div style={{ fontWeight: 500, fontSize: 13 }}>{tx.buyer?.name ?? '—'}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{tx.buyer?.email}</div>
                </td>
                <td>
                  <ArrowRight size={14} style={{ color: 'var(--text-tertiary)' }} />
                </td>
                <td>
                  <div style={{ fontWeight: 500, fontSize: 13 }}>{tx.creator?.name ?? '—'}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{tx.creator?.email}</div>
                </td>
                <td style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                  {fmtINR(tx.amount)}
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-secondary)' }}>
                  {fmtINR(tx.platformCommission)}
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--success)', fontWeight: 600 }}>
                  {fmtINR(tx.creatorEarning)}
                </td>
                <td>
                  <span className={`badge ${tx.payoutReleased ? 'success' : 'warning'}`}>
                    <span className="badge-dot" style={{ background: 'currentColor', borderRadius: '50%', width: 5, height: 5, display: 'inline-block' }} />
                    {tx.payoutReleased ? 'Released' : 'Pending'}
                  </span>
                </td>
                <td style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                  {new Date(tx.createdAt).toLocaleDateString()}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        {total > LIMIT && (
          <div className="pagination">
            <span>
              Showing {skip + 1}–{Math.min(skip + LIMIT, total)} of {total} transactions
            </span>
            <div className="pagination-controls">
              <button
                className="btn btn-secondary btn-sm"
                disabled={skip === 0 || loading}
                onClick={() => setSkip(Math.max(0, skip - LIMIT))}
              >
                Previous
              </button>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)', padding: '0 4px' }}>
                Page {currentPage} of {totalPages}
              </span>
              <button
                className="btn btn-secondary btn-sm"
                disabled={skip + LIMIT >= total || loading}
                onClick={() => setSkip(skip + LIMIT)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
