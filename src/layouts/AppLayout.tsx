// src/layouts/AppLayout.tsx
import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Lightbulb, Users, Wallet, ReceiptText,
  ChevronLeft, ChevronRight, Sun, Moon, Bell, LogOut, Menu, X
} from 'lucide-react';
import type { AdminUser } from '../types';

interface Props {
  user: AdminUser;
  onLogout: () => void;
  pendingIdeas?: number;
  pendingWithdrawals?: number;
  toastNode: React.ReactNode;
}

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/ideas', icon: Lightbulb, label: 'Ideas', badgeKey: 'ideas' },
  { to: '/users', icon: Users, label: 'Users' },
  { to: '/withdrawals', icon: Wallet, label: 'Withdrawals', badgeKey: 'withdrawals' },
  { to: '/transactions', icon: ReceiptText, label: 'Transactions' },
];

export default function AppLayout({ user, onLogout, pendingIdeas = 0, pendingWithdrawals = 0, toastNode }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    (localStorage.getItem('admin_theme') as 'light' | 'dark') || 'dark'
  );
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('admin_theme', theme);
  }, [theme]);

  const getBadge = (key?: string) => {
    if (key === 'ideas') return pendingIdeas;
    if (key === 'withdrawals') return pendingWithdrawals;
    return 0;
  };

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay${mobileOpen ? ' visible' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      {/* Sidebar */}
      <nav className={`sidebar${collapsed ? ' collapsed' : ''}${mobileOpen ? ' mobile-open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-mark">IH</div>
          <div className="logo-text">
            Innovative Hub
            <span className="logo-sub">Admin Console</span>
          </div>
        </div>

        <div className="sidebar-nav">
          <span className="nav-section-label">Main</span>
          {navItems.map(item => {
            const badge = getBadge(item.badgeKey);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <item.icon className="nav-icon" size={18} />
                <span className="nav-label">{item.label}</span>
                {badge > 0 && <span className="nav-badge">{badge}</span>}
              </NavLink>
            );
          })}
        </div>

        <div className="sidebar-footer">
          <button
            className="nav-item"
            onClick={handleLogout}
            style={{ color: 'var(--danger)', width: '100%' }}
          >
            <LogOut className="nav-icon" size={18} />
            <span className="nav-label">Sign out</span>
          </button>
        </div>

        {/* Collapse toggle (desktop only) */}
        <button
          className="sidebar-toggle"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </nav>

      {/* Main area */}
      <div className="main-area">
        {/* Header */}
        <header className="header">
          <div className="header-left">
            <button
              className="icon-btn"
              style={{ display: 'none' }}
              id="mobile-menu-btn"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <style>{`@media (max-width: 768px) { #mobile-menu-btn { display: flex !important; } }`}</style>
          </div>

          <div className="header-right">
            <button
              className="icon-btn"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {(pendingIdeas > 0 || pendingWithdrawals > 0) && (
              <button className="icon-btn" style={{ position: 'relative' }}>
                <Bell size={16} />
                <span style={{
                  position: 'absolute', top: 6, right: 6,
                  width: 7, height: 7, borderRadius: '50%',
                  background: 'var(--danger)', border: '2px solid var(--bg-surface)'
                }} />
              </button>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ textAlign: 'right', display: 'none' }} id="user-info">
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{user.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{user.email}</div>
              </div>
              <style>{`@media (min-width: 640px) { #user-info { display: block !important; } }`}</style>
              <div className="avatar" title={user.name}>{initials}</div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="page-content">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {toastNode}
    </div>
  );
}
