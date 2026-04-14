// src/App.tsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

import { useAuth } from './hooks/useAuth';
import { useToast } from './hooks/useToast';
import { ToastContainer } from './components/ui';

import AppLayout from './layouts/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Ideas from './pages/Ideas';
import Users from './pages/Users';
import Withdrawals from './pages/Withdrawals';
import Transactions from './pages/Transactions';

// Set initial theme
const savedTheme = localStorage.getItem('admin_theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);

function RequireAuth({ children, isAuthenticated, loading }: {
  children: React.ReactNode;
  isAuthenticated: boolean;
  loading: boolean;
}) {
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg-base)'
      }}>
        <div className="spinner spinner-lg" />
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  const { user, loading, login, logout } = useAuth();
  const { toasts, addToast, removeToast } = useToast();
  const [pendingIdeas, setPendingIdeas] = useState(0);
  const [pendingWithdrawals, setPendingWithdrawals] = useState(0);

  const isAuthenticated = !!user;

  const toastNode = <ToastContainer toasts={toasts} onRemove={removeToast} />;

  return (
    <BrowserRouter>
      <Routes>
        {/* Login */}
        <Route
          path="/login"
          element={
            <Login
              onLogin={login}
              isAuthenticated={isAuthenticated}
            />
          }
        />

        {/* Protected layout */}
        <Route
          path="/"
          element={
            <RequireAuth isAuthenticated={isAuthenticated} loading={loading}>
              <AppLayout
                user={user!}
                onLogout={logout}
                pendingIdeas={pendingIdeas}
                pendingWithdrawals={pendingWithdrawals}
                toastNode={toastNode}
              />
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route
            path="dashboard"
            element={
              <Dashboard
                onStatsLoad={(ideas, withdrawals) => {
                  setPendingIdeas(ideas);
                  setPendingWithdrawals(withdrawals);
                }}
                toastFn={addToast}
              />
            }
          />
          <Route
            path="ideas"
            element={<Ideas toastFn={addToast} />}
          />
          <Route
            path="users"
            element={<Users currentUser={user!} toastFn={addToast} />}
          />
          <Route
            path="withdrawals"
            element={<Withdrawals toastFn={addToast} />}
          />
          <Route
            path="transactions"
            element={<Transactions toastFn={addToast} />}
          />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
