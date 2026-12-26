import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { PdfThumbnail } from '../components/PdfThumbnail';
import { TiltCard3D } from '../components/TiltCard3D';
import type { CertificateItem } from '../types/portfolio';

export const CertificatesPage: React.FC = () => {
  const { portfolio, auth, showToast } = usePortfolio();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pdfPage, setPdfPage] = useState(1);

  const certificates = portfolio?.certificates ?? [];

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    certificates.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set);
  }, [certificates]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return certificates.filter((c) => {
      const catMatch = selectedCategory === 'All' || c.category === selectedCategory;
      const textMatch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.issuer.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q));
      return catMatch && textMatch;
    });
  }, [certificates, search, selectedCategory]);

  const copyCode = async (val: string, id: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedId(id);
      showToast('Verification code copied!');
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      showToast('Could not copy automatically.', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[#050816] text-slate-100 pt-24 pb-20 cyber-grid spotlight-bg">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Unique Vault Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative glass-panel-strong gradient-border rounded-[2rem] p-7 sm:p-10 mb-10 overflow-hidden"
        >
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-purple-600/20 blur-3xl" />

          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-cyan-300 hover:text-white mb-4"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to 3D Portfolio
              </Link>
              <div className="flex items-center gap-2.5 mb-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-200">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified Credentials Vault
                </span>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
                CERTIFICATES <span className="text-gradient">GALLERY</span>
              </h1>
              <p className="text-slate-300 text-sm sm:text-base max-w-2xl mt-2.5">
                Explore {portfolio?.profile?.fullName || 'R. Srinavin'}&apos;s authentic certificates in Computer Hardware &amp; Networking, Cybersecurity, AI Fundamentals, and Power BI Data Analytics. Click any credential to inspect the full PDF/image and details.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <div className="glass-panel rounded-2xl px-5 py-3.5 flex items-center gap-3.5 border border-cyan-400/30">
                <Award className="h-8 w-8 text-cyan-300" />
                <div>
                  <p className="font-display text-2xl font-bold text-white leading-none">
                    {certificates.length}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400 mt-1">
                    Verified Credentials
                  </p>
                </div>
              </div>
              {auth.authenticated && (
                <Link
                  to="/admin"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-glow-cyan hover:brightness-110 transition-all"
                >
                  <Sparkles className="h-4 w-4" />
                  Add / Manage Certificates
                </Link>
              )}
            </div>
          </div>
        </motion.div>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search certificate, issuer, or skill..."
              className="w-full rounded-full glass-panel border border-slate-700/80 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-glow'
                      : 'glass-panel text-slate-300 hover:text-white hover:border-cyan-400/40'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Certificate Cards Grid */}
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center">
            <Award className="h-12 w-12 text-slate-600 mx-auto mb-3" />
            <p className="font-display text-xl text-white">No matching certificates</p>
            <p className="text-sm text-slate-400 mt-1">Try clearing your search or category filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((cert, idx) => (
              <motion.div
                key={cert.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
              >
                <TiltCard3D
                  intensity={10}
                  className="h-full glass-panel gradient-border rounded-3xl overflow-hidden flex flex-col group cursor-pointer"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setPdfPage(1);
                      setActiveCert(cert);
                    }}
                    className="text-left flex flex-col h-full w-full focus:outline-none"
                  >
                    {/* Preview Frame */}
                    <div className="relative h-56 w-full bg-slate-900 overflow-hidden p-3">
                      <div className="h-full w-full rounded-xl overflow-hidden bg-white shadow-lg">
                        {cert.fileType === 'pdf' ? (
                          <PdfThumbnail url={cert.fileUrl} alt={cert.title} className="h-full w-full" />
                        ) : (
                          <img
                            src={cert.fileUrl}
                            alt={cert.title}
                            className="h-full w-full object-contain bg-white"
                            loading="lazy"
                          />
                        )}
                      </div>
                      <span className="absolute top-5 right-5 rounded-full bg-[#050816]/90 border border-cyan-400/40 px-2.5 py-0.5 font-mono text-[10px] uppercase text-cyan-200 backdrop-blur">
                        {cert.category}
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-t from-[#050816]/85 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-5">
                        <span className="rounded-full bg-cyan-500/90 text-[#050816] font-semibold text-xs px-4 py-1.5 shadow-lg">
                          Inspect Credential
                        </span>
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="p-5 flex-1 flex flex-col">
                      <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-purple-300">
                        {cert.subtitle}
                      </span>
                      <h2 className="font-display text-lg font-bold text-white mt-1 group-hover:text-cyan-200 transition-colors">
                        {cert.title}
                      </h2>
                      <p className="text-xs text-blue-300 mt-1">{cert.issuer}</p>
                      <p className="text-xs text-slate-400 mt-2.5 line-clamp-2 leading-relaxed">
                        {cert.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {cert.skills.slice(0, 4).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md bg-slate-900/80 border border-slate-700/80 px-2 py-0.5 font-mono text-[10px] text-cyan-200"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>

                      <div className="mt-auto pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-cyan-400" />
                          {cert.issueDate || 'Verified'}
                        </span>
                        <span className="text-emerald-300 font-semibold">
                          {cert.grade || cert.duration || cert.fileType.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </button>
                </TiltCard3D>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Inspector */}
      <AnimatePresence>
        {activeCert && (
          <div className="fixed inset-0 z-[85] flex items-center justify-center p-3 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveCert(null)}
              className="absolute inset-0 bg-[#02040d]/88 backdrop-blur-lg"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="relative w-full max-w-6xl max-h-[92dvh] glass-panel-strong gradient-border rounded-3xl overflow-hidden flex flex-col lg:flex-row"
            >
              <button
                type="button"
                onClick={() => setActiveCert(null)}
                className="absolute top-3.5 right-3.5 z-20 rounded-full bg-slate-950/80 border border-slate-700 p-2 text-slate-200 hover:text-white hover:border-cyan-400"
                aria-label="Close certificate viewer"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Viewer Pane */}
              <div className="lg:w-7/12 bg-slate-950/90 p-4 flex flex-col min-h-[320px] max-h-[55dvh] lg:max-h-[92dvh]">
                <div className="flex-1 rounded-2xl overflow-hidden bg-white flex items-center justify-center">
                  {activeCert.fileType === 'pdf' ? (
                    activeCert.marksBreakdown ? (
                      <PdfThumbnail
                        url={activeCert.fileUrl}
                        alt={`${activeCert.title} page ${pdfPage}`}
                        pageNumber={pdfPage}
                        className="h-full w-full max-h-[75dvh]"
                      />
                    ) : (
                      <iframe
                        src={`${activeCert.fileUrl}#toolbar=1`}
                        title={activeCert.title}
                        className="w-full h-full min-h-[360px] lg:min-h-[72dvh] bg-white"
                      />
                    )
                  ) : (
                    <img
                      src={activeCert.fileUrl}
                      alt={activeCert.title}
                      className="max-h-[75dvh] w-full object-contain bg-white"
                    />
                  )}
                </div>

                {/* Page Switcher for Multi-page NCVRT Certificate */}
                {activeCert.marksBreakdown && (
                  <div className="flex items-center justify-center gap-2 mt-3">
                    {[
                      { p: 1, label: 'Certificate' },
                      { p: 2, label: 'Statement of Marks' },
                      { p: 3, label: 'QR Verification' },
                    ].map(({ p, label }) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPdfPage(p)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-mono transition-all ${
                          pdfPage === p
                            ? 'bg-cyan-500 text-[#050816] font-semibold'
                            : 'bg-slate-900 border border-slate-700 text-slate-300 hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Details Sidebar */}
              <div className="lg:w-5/12 p-6 overflow-y-auto space-y-5">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-cyan-300 bg-cyan-500/10 border border-cyan-400/30 rounded-full px-2.5 py-1">
                    {activeCert.category}
                  </span>
                  <h2 className="font-display text-2xl font-bold text-white mt-3 pr-8">
                    {activeCert.title}
                  </h2>
                  <p className="text-sm text-purple-300 mt-1">{activeCert.subtitle}</p>
                  <p className="text-xs text-blue-300 mt-2">{activeCert.issuer}</p>
                  {activeCert.platform && (
                    <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                      {activeCert.platform}
                    </p>
                  )}
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">{activeCert.description}</p>

                {/* Key Info Chips */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3">
                    <p className="font-mono text-[10px] text-slate-400 uppercase flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-cyan-400" /> Issued
                    </p>
                    <p className="text-xs font-medium text-white mt-1">
                      {activeCert.issueDate || 'Verified'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3">
                    <p className="font-mono text-[10px] text-slate-400 uppercase flex items-center gap-1">
                      <Clock className="h-3 w-3 text-purple-400" /> Duration
                    </p>
                    <p className="text-xs font-medium text-white mt-1">
                      {activeCert.duration || '—'}
                    </p>
                  </div>
                </div>

                {/* Credential ID Copy */}
                {activeCert.credentialId && (
                  <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] text-slate-400 uppercase">
                        Credential / Validation ID
                      </p>
                      <p className="font-mono text-xs text-cyan-200 truncate mt-0.5">
                        {activeCert.credentialId}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyCode(activeCert.credentialId, activeCert.id)}
                      className="rounded-lg bg-slate-800 hover:bg-slate-700 p-2 text-cyan-300 shrink-0"
                      aria-label="Copy credential ID"
                    >
                      {copiedId === activeCert.id ? (
                        <Check className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                )}

                {/* NCVRT Marks Breakdown Bars */}
                {activeCert.marksBreakdown && (
                  <div className="rounded-2xl bg-slate-950/70 border border-cyan-500/25 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-[10px] tracking-widest uppercase text-cyan-300">
                        Statement of Marks
                      </p>
                      <span className="font-mono text-xs font-semibold text-emerald-300">
                        {activeCert.marksBreakdown.totalObtained}/
                        {activeCert.marksBreakdown.totalMax} ({activeCert.marksBreakdown.percentage})
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {activeCert.marksBreakdown.rows.map((row) => (
                        <div key={row.paper}>
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-slate-300 truncate pr-2">{row.subject}</span>
                            <span className="font-mono text-white shrink-0">
                              {row.obtained}/{row.max}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-400"
                              style={{ width: `${(row.obtained / row.max) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Highlights */}
                {activeCert.highlights?.length > 0 && (
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-2">
                      Key Highlights
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {activeCert.highlights.map((h, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap gap-2.5 pt-2">
                  <a
                    href={activeCert.fileUrl}
                    download={activeCert.originalFilename || true}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-xs font-semibold text-white hover:brightness-110 transition-all"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </a>
                  <a
                    href={activeCert.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl glass-panel border border-cyan-400/35 px-4 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/10"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open Original
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
