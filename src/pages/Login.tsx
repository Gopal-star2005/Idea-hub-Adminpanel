// src/pages/Login.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Loader2, Shield } from 'lucide-react';
import { login as apiLogin } from '../api';
import type { AdminUser } from '../types';

interface Props {
  onLogin: (token: string, user: AdminUser) => void;
  isAuthenticated: boolean;
}

export default function Login({ onLogin, isAuthenticated }: Props) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError('Please enter email and password.'); return; }
    setLoading(true);
    setError('');
    try {
      const data = await apiLogin(email, password);
      if (data.user.role !== 'admin') {
        setError('Access denied. Admin account required.');
        return;
      }
      onLogin(data.token, data.user as AdminUser);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <motion.div
        className="login-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      >
        <div className="login-logo">
          <div className="logo-mark" style={{ width: 40, height: 40, fontSize: 15 }}>IH</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Innovative Hub</div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Admin Console</div>
          </div>
        </div>

        <h1 className="login-heading">Welcome back</h1>
        <p className="login-subheading">Sign in to access the operator console</p>

        {import.meta.env.DEV && (
          <div
            style={{
              marginBottom: 16,
              padding: '10px 14px',
              borderRadius: 8,
              fontSize: 12,
              lineHeight: 1.45,
              background: 'var(--bg-surface-2)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <strong style={{ color: 'var(--text-primary)' }}>Local dev:</strong> the API creates a default admin when the
            server starts (see backend console). Use{' '}
            <code style={{ fontSize: 11 }}>admin@hub.test</code> / <code style={{ fontSize: 11 }}>Password123!</code>{' '}
            unless you changed it in <code style={{ fontSize: 11 }}>.env</code>.
          </div>
        )}

        {error && (
          <motion.div
            className="alert-banner danger"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            style={{ marginBottom: 20 }}
          >
            <Shield size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </motion.div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email address</label>
            <input
              id="email"
              className="input"
              type="email"
              placeholder="admin@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                className="input"
                type={showPass ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                disabled={loading}
                style={{ paddingRight: 42 }}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                style={{
                  position: 'absolute', right: 12, top: '50%',
                  transform: 'translateY(-50%)', background: 'none',
                  border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)',
                  display: 'flex'
                }}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-full"
            style={{ marginTop: 24, justifyContent: 'center', height: 44, fontSize: 14 }}
            disabled={loading}
          >
            {loading ? (
              <><Loader2 size={16} style={{ animation: 'spin 0.7s linear infinite' }} /> Signing in...</>
            ) : 'Sign in'}
          </button>
        </form>

        <div style={{ marginTop: 24, padding: '12px 16px', background: 'var(--bg-surface-2)', borderRadius: 8, fontSize: 12, color: 'var(--text-tertiary)' }}>
          🔒 This console is restricted to authorised company admins only. Unauthorized access attempts are logged.
        </div>
      </motion.div>
    </div>
  );
}
