// src/pages/Users.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, Users as UsersIcon, Shield, User as UserIcon } from 'lucide-react';
import { fetchUsers, updateUserRole } from '../api';
import type { User } from '../types';
import { Badge, SkeletonRow, EmptyState, ConfirmDialog } from '../components/ui';
import type { AdminUser } from '../types';

interface Props {
  currentUser: AdminUser;
  toastFn: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const LIMIT = 20;

export default function Users({ currentUser, toastFn }: Props) {
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [skip, setSkip] = useState(0);
  const [roleConfirm, setRoleConfirm] = useState<{ user: User; newRole: 'admin' | 'user' } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchUsers({ q: search, role: roleFilter, limit: LIMIT, skip });
      setUsers(data.users);
      setTotal(data.total ?? data.users.length);
    } catch (e) {
      toastFn(e instanceof Error ? e.message : 'Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, skip]);

  useEffect(() => { load(); }, [load]);

  // Debounce search
  const [searchInput, setSearchInput] = useState('');
  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput); setSkip(0); }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const handleRoleToggle = async () => {
    if (!roleConfirm) return;
    setActionLoading(true);
    try {
      const data = await updateUserRole(roleConfirm.user._id, roleConfirm.newRole);
      setUsers(prev => prev.map(u => u._id === data.user._id ? data.user : u));
      toastFn(`${roleConfirm.user.name} is now ${roleConfirm.newRole}`, 'success');
      setRoleConfirm(null);
    } catch (e) {
      toastFn(e instanceof Error ? e.message : 'Failed to update role', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const totalPages = Math.ceil(total / LIMIT);
  const currentPage = Math.floor(skip / LIMIT) + 1;

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">
            {total > 0 ? `${total} users registered` : 'Manage platform users and roles'}
          </p>
        </div>
      </div>

      <div className="filters-bar">
        <div className="input-with-icon" style={{ flex: 1, maxWidth: 360 }}>
          <Search size={15} className="input-icon" />
          <input
            className="input"
            placeholder="Search by name, email, username…"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
          />
        </div>
        <select
          className="input"
          style={{ width: 160 }}
          value={roleFilter}
          onChange={e => { setRoleFilter(e.target.value); setSkip(0); }}
        >
          <option value="">All roles</option>
          <option value="user">Users</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && Array.from({ length: 10 }).map((_, i) => <SkeletonRow key={i} cols={6} />)}
            {!loading && users.length === 0 && (
              <tr>
                <td colSpan={6}>
                  <EmptyState
                    icon={<UsersIcon size={24} />}
                    title="No users found"
                    description={search ? `No results for "${search}"` : 'No users registered yet.'}
                  />
                </td>
              </tr>
            )}
            {!loading && users.map((user, i) => (
              <motion.tr
                key={user._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.02 }}
              >
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="avatar" style={{ width: 32, height: 32, fontSize: 12, flexShrink: 0 }}>
                      {getInitials(user.name)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{user.name}</div>
                      {user._id === currentUser._id && (
                        <span style={{ fontSize: 10, color: 'var(--accent)', fontWeight: 600 }}>YOU</span>
                      )}
                    </div>
                  </div>
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)' }}>
                  {user.username ? `@${user.username}` : '—'}
                </td>
                <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{user.email}</td>
                <td><Badge status={user.role} /></td>
                <td style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
                <td>
                  {user._id !== currentUser._id ? (
                    <button
                      className={`btn btn-sm ${user.role === 'admin' ? 'btn-warning' : 'btn-secondary'}`}
                      onClick={() => setRoleConfirm({ user, newRole: user.role === 'admin' ? 'user' : 'admin' })}
                      title={user.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                    >
                      {user.role === 'admin' ? <UserIcon size={13} /> : <Shield size={13} />}
                      {user.role === 'admin' ? 'Demote' : 'Make Admin'}
                    </button>
                  ) : (
                    <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>—</span>
                  )}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        {total > LIMIT && (
          <div className="pagination">
            <span>Showing {skip + 1}–{Math.min(skip + LIMIT, total)} of {total}</span>
            <div className="pagination-controls">
              <button
                className="btn btn-secondary btn-sm"
                disabled={skip === 0}
                onClick={() => setSkip(Math.max(0, skip - LIMIT))}
              >
                Previous
              </button>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                Page {currentPage} of {totalPages}
              </span>
              <button
                className="btn btn-secondary btn-sm"
                disabled={skip + LIMIT >= total}
                onClick={() => setSkip(skip + LIMIT)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {roleConfirm && (
        <ConfirmDialog
          open={!!roleConfirm}
          onClose={() => setRoleConfirm(null)}
          onConfirm={handleRoleToggle}
          title={roleConfirm.newRole === 'admin' ? 'Grant Admin Access' : 'Revoke Admin Access'}
          message={`Are you sure you want to ${roleConfirm.newRole === 'admin' ? 'promote' : 'demote'} ${roleConfirm.user.name} to ${roleConfirm.newRole}?`}
          confirmLabel={roleConfirm.newRole === 'admin' ? 'Promote to Admin' : 'Demote to User'}
          variant={roleConfirm.newRole === 'admin' ? 'warning' : 'danger'}
          loading={actionLoading}
        />
      )}
    </div>
  );
}
