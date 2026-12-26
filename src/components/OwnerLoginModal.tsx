import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, Lock, ShieldCheck, User, X } from 'lucide-react';
import { api } from '../lib/api';
import { usePortfolio } from '../context/PortfolioContext';

export const OwnerLoginModal: React.FC = () => {
  const { loginModalOpen, closeLoginModal, refreshAuth, showToast, portfolio } = usePortfolio();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.login(username.trim(), password);
      await refreshAuth();
      setUsername('');
      setPassword('');
      closeLoginModal();
      showToast('Owner ID verified. Welcome back, Srinavin!');
      navigate('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {loginModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLoginModal}
            className="absolute inset-0 bg-[#030511]/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="relative w-full max-w-md glass-panel-strong gradient-border rounded-3xl p-7 shadow-2xl overflow-hidden"
          >
            <div className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-purple-600/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-cyan-500/20 blur-3xl" />

            <button
              type="button"
              onClick={closeLoginModal}
              className="absolute top-4 right-4 rounded-full p-2 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close Owner ID Login"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative flex flex-col items-center text-center mb-6">
              <div className="relative mb-3">
                <div className="h-16 w-16 rounded-full overflow-hidden ring-2 ring-cyan-400/70 shadow-glow-cyan bg-slate-900">
                  <img
                    src={portfolio?.profile?.photoUrl || '/uploads/profile/srinavin-profile.jpg'}
                    alt="Owner profile"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 ring-2 ring-[#050816]">
                  <Lock className="h-3 w-3 text-white" />
                </span>
              </div>

              <span className="font-mono text-[10px] tracking-[0.26em] uppercase text-cyan-300 bg-cyan-500/10 border border-cyan-500/25 rounded-full px-3 py-1 mb-2">
                Protected Portal
              </span>
              <h2 className="font-display text-2xl font-bold text-white">Owner ID Login</h2>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Restricted to the portfolio owner to manage certificates, resume PDF, profile photo, and details.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="relative space-y-4">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1.5">
                  Owner Username
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter owner username"
                    className="w-full rounded-xl bg-slate-950/70 border border-slate-700/80 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full rounded-xl bg-slate-950/70 border border-slate-700/80 pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-300"
                    aria-label="Toggle password visibility"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-3.5 py-2.5 text-xs text-rose-200">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 py-3 text-sm font-semibold text-white shadow-glow hover:brightness-110 active:scale-[0.99] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              >
                <ShieldCheck className="h-4 w-4" />
                {submitting ? 'Verifying Owner ID...' : 'Unlock Owner Studio'}
              </button>
            </form>

            <p className="relative text-center text-[11px] text-slate-500 mt-5 font-mono">
              Secured with hashed server-side authentication
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
