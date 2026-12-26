import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { AuthState, PortfolioData } from '../types/portfolio';

interface PortfolioContextValue {
  portfolio: PortfolioData | null;
  loading: boolean;
  error: string | null;
  auth: AuthState;
  loginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
  refreshPortfolio: () => Promise<void>;
  setPortfolioData: (data: PortfolioData) => void;
  refreshAuth: () => Promise<void>;
  logout: () => Promise<void>;
  toast: { message: string; type: 'success' | 'error' } | null;
  showToast: (message: string, type?: 'success' | 'error') => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [auth, setAuth] = useState<AuthState>({ authenticated: false });
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3600);
  }, []);

  const refreshPortfolio = useCallback(async () => {
    try {
      setError(null);
      const data = await api.getPortfolio();
      setPortfolio(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load portfolio data.');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const state = await api.getAuthMe();
      setAuth(state);
    } catch {
      setAuth({ authenticated: false });
    }
  }, []);

  useEffect(() => {
    void refreshPortfolio();
    void refreshAuth();
  }, [refreshPortfolio, refreshAuth]);

  const logout = useCallback(async () => {
    await api.logout();
    setAuth({ authenticated: false });
    showToast('Signed out from Owner ID.');
  }, [showToast]);

  return (
    <PortfolioContext.Provider
      value={{
        portfolio,
        loading,
        error,
        auth,
        loginModalOpen,
        openLoginModal: () => setLoginModalOpen(true),
        closeLoginModal: () => setLoginModalOpen(false),
        refreshPortfolio,
        setPortfolioData: setPortfolio,
        refreshAuth,
        logout,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[90] max-w-sm">
          <div
            className={`glass-panel-strong rounded-xl px-4 py-3 text-sm font-medium shadow-2xl border flex items-center gap-2.5 ${
              toast.type === 'error'
                ? 'border-rose-500/40 text-rose-200'
                : 'border-cyan-400/40 text-cyan-100'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                toast.type === 'error' ? 'bg-rose-400' : 'bg-cyan-400'
              }`}
            />
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return ctx;
}
