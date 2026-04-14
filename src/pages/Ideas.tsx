// src/pages/Ideas.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, Eye, Check, X, RotateCcw, Lightbulb } from 'lucide-react';
import { fetchIdeas, updateIdeaStatus } from '../api';
import type { Idea } from '../types';
import { Badge, SkeletonRow, EmptyState, Modal, ConfirmDialog } from '../components/ui';

interface Props {
  toastFn: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

type StatusFilter = 'all' | 'pending' | 'approved' | 'rejected';

export default function Ideas({ toastFn }: Props) {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Idea | null>(null);
  const [previewIdea, setPreviewIdea] = useState<Idea | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    idea: Idea; action: 'approved' | 'rejected' | 'pending'
  } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchIdeas(filter);
      setIdeas(data.ideas);
    } catch (e) {
      toastFn(e instanceof Error ? e.message : 'Failed to load ideas', 'error');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const handleAction = async () => {
    if (!confirmAction) return;
    setActionLoading(true);
    try {
      const data = await updateIdeaStatus(confirmAction.idea._id, confirmAction.action);
      setIdeas(prev => prev.map(i => i._id === data.idea._id ? data.idea : i));
      const labels = { approved: 'approved', rejected: 'rejected', pending: 'reset to pending' };
      toastFn(`"${confirmAction.idea.title}" ${labels[confirmAction.action]}`, 'success');
      setConfirmAction(null);
    } catch (e) {
      toastFn(e instanceof Error ? e.message : 'Action failed', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = ideas.filter(idea => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      idea.title.toLowerCase().includes(q) ||
      idea.description?.toLowerCase().includes(q) ||
      idea.creatorId?.name?.toLowerCase().includes(q) ||
      idea.creatorId?.email?.toLowerCase().includes(q)
    );
  });

  const counts = {
    all: ideas.length,
    pending: ideas.filter(i => i.approvalStatus === 'pending').length,
    approved: ideas.filter(i => i.approvalStatus === 'approved').length,
    rejected: ideas.filter(i => i.approvalStatus === 'rejected').length,
  };

  const actionConfig = {
    approved: { label: 'Approve', variant: 'success' as const },
    rejected: { label: 'Reject', variant: 'danger' as const },
    pending: { label: 'Reset to Pending', variant: 'warning' as const },
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Idea Moderation</h1>
          <p className="page-subtitle">Review, approve, or reject submitted ideas</p>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="filter-tabs">
          {(['all', 'pending', 'approved', 'rejected'] as StatusFilter[]).map(s => (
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
        <div className="input-with-icon" style={{ flex: 1, maxWidth: 320 }}>
          <Search size={15} className="input-icon" />
          <input
            className="input"
            placeholder="Search by title, creator…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Creator</th>
              <th>Category</th>
              <th>Type</th>
              <th>Status</th>
              <th>Submitted</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} cols={7} />)}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={7}>
                  <EmptyState
                    icon={<Lightbulb size={24} />}
                    title="No ideas found"
                    description={filter !== 'all' ? `No ${filter} ideas to show.` : 'No ideas submitted yet.'}
                  />
                </td>
              </tr>
            )}
            {!loading && filtered.map((idea, i) => (
              <motion.tr
                key={idea._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.02 }}
              >
                <td>
                  <div style={{ fontWeight: 600, maxWidth: 220 }} className="truncate">{idea.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                    {idea.isFree ? 'Free' : `₹${idea.price}`}
                  </div>
                </td>
                <td>
                  <div style={{ fontWeight: 500 }}>{idea.creatorId?.name ?? '—'}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{idea.creatorId?.email}</div>
                </td>
                <td><span style={{ textTransform: 'capitalize', fontSize: 12 }}>{idea.category}</span></td>
                <td>
                  <span className={`badge ${idea.level}`} style={{ textTransform: 'capitalize' }}>
                    {idea.level}
                  </span>
                </td>
                <td><Badge status={idea.approvalStatus} /></td>
                <td style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                  {new Date(idea.createdAt).toLocaleDateString()}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      className="btn btn-ghost btn-sm"
                      title="Preview"
                      onClick={() => setPreviewIdea(idea)}
                    >
                      <Eye size={14} />
                    </button>
                    {idea.approvalStatus !== 'approved' && (
                      <button
                        className="btn btn-success btn-sm"
                        title="Approve"
                        onClick={() => setConfirmAction({ idea, action: 'approved' })}
                      >
                        <Check size={14} />
                      </button>
                    )}
                    {idea.approvalStatus !== 'rejected' && (
                      <button
                        className="btn btn-danger btn-sm"
                        title="Reject"
                        onClick={() => setConfirmAction({ idea, action: 'rejected' })}
                      >
                        <X size={14} />
                      </button>
                    )}
                    {idea.approvalStatus !== 'pending' && (
                      <button
                        className="btn btn-warning btn-sm"
                        title="Reset to Pending"
                        onClick={() => setConfirmAction({ idea, action: 'pending' })}
                      >
                        <RotateCcw size={14} />
                      </button>
                    )}
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Preview Modal */}
      <Modal
        open={!!previewIdea}
        onClose={() => setPreviewIdea(null)}
        title="Idea Preview"
        maxWidth={620}
        footer={
          <button className="btn btn-secondary" onClick={() => setPreviewIdea(null)}>Close</button>
        }
      >
        {previewIdea && (
          <div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
              <Badge status={previewIdea.approvalStatus} />
              <span className="badge" style={{ background: 'var(--bg-surface-2)', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                {previewIdea.category}
              </span>
              <span className="badge" style={{ background: 'var(--bg-surface-2)', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                {previewIdea.level}
              </span>
              <span className="badge" style={{ background: 'var(--bg-surface-2)', color: 'var(--text-secondary)' }}>
                {previewIdea.isFree ? 'Free' : `₹${previewIdea.price}`}
              </span>
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>{previewIdea.title}</h2>
            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 20 }}>
              {previewIdea.description}
            </p>
            <div className="info-row">
              <span className="label">Creator</span>
              <span className="value">{previewIdea.creatorId?.name} ({previewIdea.creatorId?.email})</span>
            </div>
            <div className="info-row">
              <span className="label">Submitted</span>
              <span className="value">{new Date(previewIdea.createdAt).toLocaleString()}</span>
            </div>
            <div className="info-row">
              <span className="label">Views / Likes</span>
              <span className="value">{previewIdea.views ?? 0} views · {previewIdea.likes ?? 0} likes</span>
            </div>
            {previewIdea.tags?.length > 0 && (
              <div style={{ marginTop: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {previewIdea.tags.map(tag => (
                  <span key={tag} style={{
                    background: 'var(--accent-light)', color: 'var(--accent)',
                    padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500
                  }}>
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Quick action buttons */}
            <div style={{ marginTop: 24, display: 'flex', gap: 10 }}>
              {previewIdea.approvalStatus !== 'approved' && (
                <button
                  className="btn btn-success"
                  onClick={() => { setConfirmAction({ idea: previewIdea, action: 'approved' }); setPreviewIdea(null); }}
                >
                  <Check size={14} /> Approve
                </button>
              )}
              {previewIdea.approvalStatus !== 'rejected' && (
                <button
                  className="btn btn-danger"
                  onClick={() => { setConfirmAction({ idea: previewIdea, action: 'rejected' }); setPreviewIdea(null); }}
                >
                  <X size={14} /> Reject
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm Dialog */}
      {confirmAction && (
        <ConfirmDialog
          open={!!confirmAction}
          onClose={() => setConfirmAction(null)}
          onConfirm={handleAction}
          title={actionConfig[confirmAction.action].label + ' Idea'}
          message={`Are you sure you want to ${confirmAction.action === 'pending' ? 'reset' : confirmAction.action} "${confirmAction.idea.title}"?`}
          confirmLabel={actionConfig[confirmAction.action].label}
          variant={actionConfig[confirmAction.action].variant}
          loading={actionLoading}
        />
      )}
    </div>
  );
}
