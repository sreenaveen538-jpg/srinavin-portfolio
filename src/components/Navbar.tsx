import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Award, FileText, Home, Lock, LogOut, ShieldCheck, Menu, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export const Navbar: React.FC = () => {
  const { portfolio, auth, openLoginModal, logout } = usePortfolio();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [ownerPopover, setOwnerPopover] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOwnerPopover(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setOwnerPopover(false);
  }, [location.pathname]);

  const certCount = portfolio?.certificates?.length ?? 0;
  const photoUrl = portfolio?.profile?.photoUrl || '/uploads/profile/srinavin-profile.jpg';
  const displayName = portfolio?.profile?.displayName || 'SRINAVIN';

  const navLinks = [
    { to: '/', label: 'Portfolio', icon: Home },
    { to: '/certificates', label: 'Certificates', icon: Award, badge: certCount || undefined },
    { to: '/resume', label: 'Resume', icon: FileText },
  ];

  const handleProfileClick = () => {
    if (auth.authenticated) {
      setOwnerPopover((prev) => !prev);
    } else {
      openLoginModal();
    }
  };

  return (
    <header className="no-print fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 pt-3 pointer-events-none">
      <div className="mx-auto max-w-7xl flex items-center justify-between gap-3 pointer-events-auto">
        {/* Left Brand */}
        <Link
          to="/"
          className="glass-panel rounded-full px-4 py-2 flex items-center gap-2.5 hover:border-cyan-400/40 transition-all group"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-gradient-to-tr from-blue-500 to-cyan-300" />
          </span>
          <span className="font-display font-bold tracking-[0.2em] text-xs sm:text-sm text-white group-hover:text-cyan-200 transition-colors">
            {displayName}
          </span>
          <span className="hidden sm:inline font-mono text-[10px] tracking-widest text-slate-400 border-l border-slate-700 pl-2.5">
            DEV.3D
          </span>
        </Link>

        {/* Center Navigation Pills */}
        <nav className="hidden md:flex items-center gap-1 glass-panel rounded-full p-1.5">
          {navLinks.map(({ to, label, icon: Icon, badge }) => {
            const active =
              to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={`relative flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium tracking-wide transition-all ${
                  active
                    ? 'bg-gradient-to-r from-blue-600/80 via-indigo-600/80 to-purple-600/80 text-white shadow-glow'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
                {badge !== undefined && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-mono ${
                      active ? 'bg-white/20 text-white' : 'bg-cyan-500/20 text-cyan-300'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
          {auth.authenticated && (
            <Link
              to="/admin"
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium tracking-wide transition-all ${
                location.pathname.startsWith('/admin')
                  ? 'bg-gradient-to-r from-cyan-500/80 to-blue-600/80 text-white shadow-glow-cyan'
                  : 'text-cyan-300 hover:text-white hover:bg-cyan-500/15'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Owner Studio</span>
            </Link>
          )}
        </nav>

        {/* Right Owner Profile Avatar + Mobile Menu */}
        <div className="flex items-center gap-2" ref={popoverRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden glass-panel rounded-full p-2 text-slate-200 hover:text-white"
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={handleProfileClick}
              title={auth.authenticated ? 'Owner ID Active — Open Studio' : 'Owner ID Login'}
              aria-label={auth.authenticated ? 'Owner ID menu' : 'Open Owner ID Login'}
              className="group relative flex items-center gap-2 glass-panel rounded-full p-1 pr-3 hover:border-cyan-400/60 transition-all shadow-lg"
            >
              <span className="relative h-8 w-8 rounded-full overflow-hidden ring-2 ring-blue-500/70 group-hover:ring-cyan-400 transition-all bg-slate-900">
                <img
                  src={photoUrl}
                  alt={portfolio?.profile?.fullName || 'R. Srinavin'}
                  className="h-full w-full object-cover object-top"
                />
              </span>
              <span className="hidden sm:flex flex-col items-start leading-none">
                <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-300 flex items-center gap-1">
                  {auth.authenticated ? (
                    <>
                      <ShieldCheck className="h-3 w-3 text-emerald-400" />
                      OWNER
                    </>
                  ) : (
                    <>
                      <Lock className="h-2.5 w-2.5" />
                      OWNER ID
                    </>
                  )}
                </span>
                <span className="text-[11px] text-slate-300 group-hover:text-white">
                  {auth.authenticated ? auth.username : 'Sign In'}
                </span>
              </span>
              <span
                className={`absolute -top-0.5 left-6 h-2.5 w-2.5 rounded-full border-2 border-[#050816] ${
                  auth.authenticated ? 'bg-emerald-400' : 'bg-blue-400'
                }`}
              />
            </button>

            {auth.authenticated && ownerPopover && (
              <div className="absolute right-0 mt-2 w-60 glass-panel-strong rounded-2xl p-2 shadow-2xl border border-cyan-500/25">
                <div className="px-3 py-2.5 border-b border-slate-800/80 mb-1">
                  <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
                    Owner Session Active
                  </p>
                  <p className="text-sm font-semibold text-white mt-0.5">
                    {portfolio?.profile?.fullName || 'R. Srinavin'}
                  </p>
                  <p className="text-xs text-slate-400 font-mono">@{auth.username}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOwnerPopover(false);
                    navigate('/admin');
                  }}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-500/15 transition-colors"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Manage Certificates & Resume
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setOwnerPopover(false);
                    await logout();
                    if (location.pathname.startsWith('/admin')) navigate('/');
                  }}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-rose-300 hover:bg-rose-500/15 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Nav */}
      {menuOpen && (
        <div className="md:hidden pointer-events-auto mt-2 mx-auto max-w-sm glass-panel-strong rounded-2xl p-2 border border-blue-500/25">
          {navLinks.map(({ to, label, icon: Icon, badge }) => {
            const active =
              to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                  active ? 'bg-blue-600/30 text-white' : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-cyan-400" />
                  {label}
                </span>
                {badge !== undefined && (
                  <span className="text-xs font-mono text-cyan-300">{badge}</span>
                )}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              if (auth.authenticated) navigate('/admin');
              else openLoginModal();
            }}
            className="w-full mt-1 flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-cyan-200 border border-cyan-500/25 hover:bg-cyan-500/10"
          >
            {auth.authenticated ? <ShieldCheck className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            {auth.authenticated ? 'Open Owner Studio' : 'Owner ID Login'}
          </button>
        </div>
      )}
    </header>
  );
};
