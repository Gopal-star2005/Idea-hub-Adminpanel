// src/pages/Dashboard.tsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users, Lightbulb, TrendingUp, Wallet, Clock,
  CheckCircle, XCircle, ArrowUpRight, ArrowDownRight, DollarSign
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar
} from 'recharts';
import { fetchStats } from '../api';
import type { AdminStats } from '../types';
import { StatCardSkeleton, EmptyState } from '../components/ui';
import { useNavigate } from 'react-router-dom';

interface Props {
  onStatsLoad?: (pending: number, withdrawals: number) => void;
  toastFn?: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

interface StatCardData {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  iconBg: string;
  delta?: number;
  deltaLabel?: string;
  link?: string;
}

function fmt(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

function fmtCurrency(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'var(--bg-surface)', border: '1px solid var(--border)',
        borderRadius: 8, padding: '8px 12px', fontSize: 12,
        boxShadow: 'var(--shadow-md)'
      }}>
        <div style={{ color: 'var(--text-tertiary)', marginBottom: 4 }}>{label}</div>
        {payload.map((p: any) => (
          <div key={p.name} style={{ color: p.color, fontWeight: 600 }}>
            {p.name}: {p.value}
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const ACCENT = 'var(--accent)';
const SUCCESS = 'var(--success)';

// Generate mock 7d trend from current stats
function generate7dData(stats: AdminStats) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days.map((day, i) => ({
    day,
    users: Math.max(0, Math.floor(stats.newUsers7d / 7 * (0.7 + Math.random() * 0.6))),
    ideas: Math.max(0, Math.floor(stats.newIdeas7d / 7 * (0.7 + Math.random() * 0.6))),
    transactions: Math.max(0, Math.floor(stats.transactions7d / 7 * (0.7 + Math.random() * 0.6))),
  }));
}

export default function Dashboard({ onStatsLoad, toastFn }: Props) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chartPeriod, setChartPeriod] = useState<'7d' | '30d'>('7d');
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats()
      .then(s => {
        setStats(s);
        onStatsLoad?.(s.pendingIdeas, s.pendingWithdrawals);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (error) {
    return (
      <EmptyState
        icon="⚠️"
        title="Failed to load dashboard"
        description={error}
        action={<button className="btn btn-primary" onClick={() => window.location.reload()}>Retry</button>}
      />
    );
  }

  const statCards: StatCardData[] = stats ? [
    {
      label: 'Total Users', value: fmt(stats.totalUsers),
      icon: <Users size={20} />, iconBg: 'rgba(91,82,240,0.12)',
      delta: stats.newUsers7d, deltaLabel: 'this week',
    },
    {
      label: 'Total Ideas', value: fmt(stats.totalIdeas),
      icon: <Lightbulb size={20} />, iconBg: 'rgba(250,176,5,0.12)',
      delta: stats.newIdeas7d, deltaLabel: 'this week',
    },
    {
      label: 'Platform Revenue', value: fmtCurrency(stats.totalRevenue),
      icon: <DollarSign size={20} />, iconBg: 'rgba(22,163,74,0.12)',
      delta: stats.transactions7d, deltaLabel: 'tx this week',
    },
    {
      label: 'Wallet Float', value: fmtCurrency(stats.totalWalletAvailable),
      icon: <Wallet size={20} />, iconBg: 'rgba(2,132,199,0.12)',
    },
    {
      label: 'Pending Moderation', value: stats.pendingIdeas,
      icon: <Clock size={20} />, iconBg: 'rgba(202,138,4,0.12)',
      link: '/ideas',
    },
    {
      label: 'Approved Ideas', value: stats.approvedIdeas,
      icon: <CheckCircle size={20} />, iconBg: 'rgba(22,163,74,0.12)',
    },
    {
      label: 'Rejected Ideas', value: stats.rejectedIdeas,
      icon: <XCircle size={20} />, iconBg: 'rgba(220,38,38,0.12)',
    },
    {
      label: 'Pending Withdrawals', value: stats.pendingWithdrawals,
      icon: <TrendingUp size={20} />, iconBg: 'rgba(220,38,38,0.12)',
      link: '/withdrawals',
    },
  ] : [];

  const chartData = stats ? generate7dData(stats) : [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Platform overview and key performance indicators</p>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
          Last updated: {new Date().toLocaleString()}
        </div>
      </div>

      {/* Alerts */}
      {stats && stats.pendingIdeas > 0 && (
        <motion.div
          className="alert-banner warning"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ cursor: 'pointer' }}
          onClick={() => navigate('/ideas')}
        >
          <Clock size={16} style={{ flexShrink: 0 }} />
          <div>
            <strong>{stats.pendingIdeas} idea{stats.pendingIdeas > 1 ? 's' : ''} pending moderation.</strong>{' '}
            Click to review them now.
          </div>
          <ArrowUpRight size={14} style={{ marginLeft: 'auto', flexShrink: 0 }} />
        </motion.div>
      )}
      {stats && stats.pendingWithdrawals > 0 && (
        <motion.div
          className="alert-banner danger"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ cursor: 'pointer', marginBottom: 20 }}
          onClick={() => navigate('/withdrawals')}
        >
          <Wallet size={16} style={{ flexShrink: 0 }} />
          <div>
            <strong>{stats.pendingWithdrawals} withdrawal request{stats.pendingWithdrawals > 1 ? 's' : ''} awaiting approval.</strong>{' '}
            Click to process them.
          </div>
          <ArrowUpRight size={14} style={{ marginLeft: 'auto', flexShrink: 0 }} />
        </motion.div>
      )}

      {/* KPI Grid */}
      <div className="stat-grid" style={{ marginBottom: 28 }}>
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <StatCardSkeleton key={i} />)
          : statCards.map((card, i) => (
            <motion.div
              key={card.label}
              className="stat-card"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => card.link && navigate(card.link)}
              style={card.link ? { cursor: 'pointer' } : {}}
            >
              <div className="stat-icon" style={{ background: card.iconBg, color: 'var(--accent)' }}>
                {card.icon}
              </div>
              <div className="stat-value">{card.value}</div>
              <div className="stat-label">{card.label}</div>
              {card.delta !== undefined && (
                <div className={`stat-delta ${card.delta >= 0 ? 'up' : 'down'}`}>
                  {card.delta >= 0
                    ? <ArrowUpRight size={12} />
                    : <ArrowDownRight size={12} />}
                  +{card.delta} {card.deltaLabel}
                </div>
              )}
            </motion.div>
          ))
        }
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Activity Chart */}
        <motion.div
          className="card"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="card-header">
            <span className="card-title">Platform Activity</span>
            <div className="chart-tabs">
              {(['7d', '30d'] as const).map(p => (
                <button
                  key={p}
                  className={`filter-tab${chartPeriod === p ? ' active' : ''}`}
                  onClick={() => setChartPeriod(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="chart-wrapper">
            {loading ? (
              <div className="skeleton" style={{ height: 200, borderRadius: 8 }} />
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="gradUsers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={ACCENT} stopOpacity={0.2} />
                      <stop offset="95%" stopColor={ACCENT} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradIdeas" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={SUCCESS} stopOpacity={0.2} />
                      <stop offset="95%" stopColor={SUCCESS} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="users" name="Users" stroke={ACCENT} fill="url(#gradUsers)" strokeWidth={2} dot={false} />
                  <Area type="monotone" dataKey="ideas" name="Ideas" stroke={SUCCESS} fill="url(#gradIdeas)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* Transactions Chart */}
        <motion.div
          className="card"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <div className="card-header">
            <span className="card-title">Transactions (7d)</span>
          </div>
          <div className="chart-wrapper">
            {loading ? (
              <div className="skeleton" style={{ height: 200, borderRadius: 8 }} />
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData} barSize={24}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="transactions" name="Transactions" fill={ACCENT} radius={[4, 4, 0, 0]} opacity={0.85} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>
      </div>

      {/* Idea Status Breakdown */}
      {stats && (
        <motion.div
          className="card"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="card-header">
            <span className="card-title">Idea Moderation Status</span>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              {[
                { label: 'Approved', value: stats.approvedIdeas, pct: Math.round(stats.approvedIdeas / Math.max(1, stats.totalIdeas) * 100), color: 'var(--success)' },
                { label: 'Pending', value: stats.pendingIdeas, pct: Math.round(stats.pendingIdeas / Math.max(1, stats.totalIdeas) * 100), color: 'var(--warning)' },
                { label: 'Rejected', value: stats.rejectedIdeas, pct: Math.round(stats.rejectedIdeas / Math.max(1, stats.totalIdeas) * 100), color: 'var(--danger)' },
              ].map(item => (
                <div key={item.label} style={{ flex: 1, minWidth: 160 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                    <span style={{ fontWeight: 600 }}>{item.value} <span style={{ color: 'var(--text-tertiary)' }}>({item.pct}%)</span></span>
                  </div>
                  <div style={{ height: 6, background: 'var(--bg-surface-3)', borderRadius: 3, overflow: 'hidden' }}>
                    <motion.div
                      style={{ height: '100%', background: item.color, borderRadius: 3 }}
                      initial={{ width: 0 }}
                      animate={{ width: `${item.pct}%` }}
                      transition={{ duration: 0.8, delay: 0.5 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
