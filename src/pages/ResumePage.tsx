import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Printer,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

type ResumeViewMode = 'dossier' | 'ats' | 'pdf';

export const ResumePage: React.FC = () => {
  const { portfolio, auth } = usePortfolio();
  const hasPdf = Boolean(portfolio?.resume?.pdfUrl);
  const [mode, setMode] = useState<ResumeViewMode>('dossier');

  if (!portfolio) {
    return (
      <div className="min-h-screen bg-[#050816] flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-2 border-cyan-400/30 border-t-cyan-400 animate-spin" />
      </div>
    );
  }

  const { profile, social, education, skills, interests, certificates, resume, projects } = portfolio;
  const effectiveMode: ResumeViewMode = mode === 'pdf' && !hasPdf ? 'dossier' : mode;
  const isLightSheet = effectiveMode === 'ats';

  return (
    <div className="min-h-screen bg-[#050816] text-slate-100 pt-24 pb-20 cyber-grid spotlight-bg">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Top Controls Bar */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="no-print glass-panel-strong gradient-border rounded-[2rem] p-6 sm:p-8 mb-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-cyan-300 hover:text-white mb-3"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to 3D Portfolio
              </Link>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/15 border border-purple-400/35 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-purple-200">
                  <FileText className="h-3.5 w-3.5" />
                  Executive Resume Studio
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  {resume.versionLabel || 'Latest Edition'}
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-white">
                CURRICULUM <span className="text-gradient">VITAE</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl">
                {resume.pdfUrl
                  ? `Owner-uploaded PDF resume (${resume.originalFilename || 'resume.pdf'}) is active alongside the interactive dossier.`
                  : 'Dynamically compiled from live portfolio credentials. Print to PDF or upload a custom PDF anytime via Owner ID Studio.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-glow hover:brightness-110 transition-all"
              >
                <Printer className="h-4 w-4" />
                Print / Save PDF
              </button>
              {hasPdf && (
                <a
                  href={resume.pdfUrl}
                  download={resume.originalFilename || 'R-Srinavin-Resume.pdf'}
                  className="inline-flex items-center gap-2 rounded-full glass-panel border border-cyan-400/40 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-cyan-200 hover:bg-cyan-500/10"
                >
                  <Download className="h-4 w-4" />
                  Download PDF
                </a>
              )}
              {auth.authenticated && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 rounded-full bg-cyan-500/20 border border-cyan-400/40 px-4 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/30"
                >
                  <Sparkles className="h-4 w-4" />
                  Update Resume
                </Link>
              )}
            </div>
          </div>

          {/* Mode Toggle Pills */}
          <div className="flex flex-wrap gap-2 mt-6 pt-5 border-t border-slate-800/80">
            {[
              { id: 'dossier' as const, label: '3D Cyber Dossier', icon: Sparkles },
              { id: 'ats' as const, label: 'Clean Print / ATS View', icon: Eye },
              ...(hasPdf
                ? [{ id: 'pdf' as const, label: 'Uploaded PDF Viewer', icon: FileText }]
                : []),
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  effectiveMode === id
                    ? 'bg-cyan-500/20 border border-cyan-400/60 text-cyan-100'
                    : 'bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Uploaded PDF Mode */}
        {effectiveMode === 'pdf' && hasPdf ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel-strong rounded-3xl p-4 border border-cyan-400/30"
          >
            <div className="flex items-center justify-between px-2 pb-3 mb-2 border-b border-slate-800 text-xs font-mono text-slate-300">
              <span>{resume.originalFilename || 'Resume.pdf'}</span>
              <a
                href={resume.pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="text-cyan-300 hover:underline inline-flex items-center gap-1"
              >
                Open Fullscreen <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <iframe
              src={resume.pdfUrl}
              title="R. Srinavin Resume PDF"
              className="w-full h-[80dvh] rounded-2xl bg-white"
            />
          </motion.div>
        ) : (
          /* Interactive Dossier OR Clean ATS Sheet */
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`resume-print-sheet rounded-[2rem] overflow-hidden transition-all ${
              isLightSheet
                ? 'bg-white text-slate-900 shadow-2xl border border-slate-200 p-8 sm:p-12'
                : 'glass-panel-strong gradient-border p-7 sm:p-11'
            }`}
          >
            {/* Header Block */}
            <header
              className={`flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b ${
                isLightSheet ? 'border-slate-300' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center gap-5">
                <img
                  src={profile.photoUrl}
                  alt={profile.fullName}
                  className={`h-24 w-24 rounded-2xl object-cover object-top shrink-0 ${
                    isLightSheet ? 'ring-2 ring-slate-300' : 'ring-2 ring-cyan-400/60 shadow-glow'
                  }`}
                />
                <div>
                  <h2
                    className={`font-display text-3xl sm:text-4xl font-bold ${
                      isLightSheet ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {profile.fullName}
                  </h2>
                  <p
                    className={`text-sm sm:text-base font-medium mt-1 ${
                      isLightSheet ? 'text-blue-700' : 'text-cyan-300'
                    }`}
                  >
                    {resume.headline || profile.roleTitle}
                  </p>
                  <p
                    className={`text-xs mt-1 flex items-center gap-1.5 ${
                      isLightSheet ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    {profile.location}
                  </p>
                </div>
              </div>

              <div
                className={`space-y-1.5 text-xs ${
                  isLightSheet ? 'text-slate-700' : 'text-slate-300 font-mono'
                }`}
              >
                <a href={`mailto:${social.email}`} className="flex items-center gap-2 hover:underline">
                  <Mail className="h-3.5 w-3.5 text-cyan-500" />
                  {social.email}
                </a>
                <a
                  href={`tel:${social.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2 hover:underline"
                >
                  <Phone className="h-3.5 w-3.5 text-cyan-500" />
                  {social.phone}
                </a>
                <a
                  href={social.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 hover:underline"
                >
                  <Github className="h-3.5 w-3.5 text-cyan-500" />
                  github.com/{social.githubHandle}
                </a>
                <a
                  href={social.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 hover:underline"
                >
                  <Linkedin className="h-3.5 w-3.5 text-cyan-500" />
                  {social.linkedinName}
                </a>
              </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
              {/* Left Main Column */}
              <div className="lg:col-span-8 space-y-8">
                {/* Summary */}
                <section>
                  <h3
                    className={`font-display text-sm font-bold uppercase tracking-[0.22em] mb-3 ${
                      isLightSheet ? 'text-blue-800' : 'text-cyan-300'
                    }`}
                  >
                    Career Objective &amp; Profile
                  </h3>
                  <p
                    className={`text-sm leading-relaxed ${
                      isLightSheet ? 'text-slate-700' : 'text-slate-300'
                    }`}
                  >
                    {resume.summary}
                  </p>
                </section>

                {/* Education */}
                <section>
                  <h3
                    className={`font-display text-sm font-bold uppercase tracking-[0.22em] mb-4 flex items-center gap-2 ${
                      isLightSheet ? 'text-blue-800' : 'text-cyan-300'
                    }`}
                  >
                    <GraduationCap className="h-4 w-4" /> Education Journey
                  </h3>
                  <div className="space-y-4">
                    {education.map((edu) => (
                      <div
                        key={edu.id}
                        className={`rounded-2xl p-4 border ${
                          isLightSheet
                            ? 'bg-slate-50 border-slate-200'
                            : 'bg-slate-900/60 border-slate-800'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4
                            className={`font-display font-bold text-sm sm:text-base ${
                              isLightSheet ? 'text-slate-900' : 'text-white'
                            }`}
                          >
                            {edu.classes}
                          </h4>
                          <span
                            className={`font-mono text-[11px] ${
                              isLightSheet ? 'text-slate-500' : 'text-purple-300'
                            }`}
                          >
                            {edu.period}
                          </span>
                        </div>
                        <p
                          className={`text-xs sm:text-sm font-medium mt-0.5 ${
                            isLightSheet ? 'text-blue-700' : 'text-blue-300'
                          }`}
                        >
                          {edu.institution}
                        </p>
                        <p
                          className={`text-xs mt-1.5 ${
                            isLightSheet ? 'text-slate-600' : 'text-slate-400'
                          }`}
                        >
                          {edu.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Certifications */}
                <section>
                  <h3
                    className={`font-display text-sm font-bold uppercase tracking-[0.22em] mb-4 flex items-center gap-2 ${
                      isLightSheet ? 'text-blue-800' : 'text-cyan-300'
                    }`}
                  >
                    <Award className="h-4 w-4" /> Verified Certifications ({certificates.length})
                  </h3>
                  <div className="space-y-3">
                    {certificates.map((cert) => (
                      <div
                        key={cert.id}
                        className={`rounded-2xl p-4 border ${
                          isLightSheet
                            ? 'bg-slate-50 border-slate-200'
                            : 'bg-slate-900/60 border-slate-800'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h4
                              className={`font-display font-bold text-sm ${
                                isLightSheet ? 'text-slate-900' : 'text-white'
                              }`}
                            >
                              {cert.title}
                            </h4>
                            <p
                              className={`text-xs mt-0.5 ${
                                isLightSheet ? 'text-slate-600' : 'text-blue-300'
                              }`}
                            >
                              {cert.issuer}
                            </p>
                          </div>
                          <span
                            className={`font-mono text-[11px] shrink-0 ${
                              isLightSheet ? 'text-emerald-700 font-semibold' : 'text-emerald-300'
                            }`}
                          >
                            {cert.grade || cert.duration || cert.issueDate}
                          </span>
                        </div>
                        <p
                          className={`text-[11px] mt-1.5 font-mono ${
                            isLightSheet ? 'text-slate-500' : 'text-slate-400'
                          }`}
                        >
                          Issued: {cert.issueDate || 'Verified'}
                          {cert.credentialId ? ` · ID: ${cert.credentialId}` : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Projects if any added */}
                {projects.length > 0 && (
                  <section>
                    <h3
                      className={`font-display text-sm font-bold uppercase tracking-[0.22em] mb-4 ${
                        isLightSheet ? 'text-blue-800' : 'text-cyan-300'
                      }`}
                    >
                      Projects
                    </h3>
                    <div className="space-y-3">
                      {projects.map((p) => (
                        <div
                          key={p.id}
                          className={`rounded-2xl p-4 border ${
                            isLightSheet
                              ? 'bg-slate-50 border-slate-200'
                              : 'bg-slate-900/60 border-slate-800'
                          }`}
                        >
                          <h4 className="font-display font-bold text-sm">{p.title}</h4>
                          <p
                            className={`text-xs mt-1 ${
                              isLightSheet ? 'text-slate-600' : 'text-slate-400'
                            }`}
                          >
                            {p.description || p.tagline}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>

              {/* Right Sidebar Column */}
              <aside className="lg:col-span-4 space-y-6">
                <section
                  className={`rounded-2xl p-5 border ${
                    isLightSheet ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <h3
                    className={`font-display text-xs font-bold uppercase tracking-[0.22em] mb-4 ${
                      isLightSheet ? 'text-blue-800' : 'text-cyan-300'
                    }`}
                  >
                    Technical Skills
                  </h3>
                  <div className="space-y-4">
                    {skills.map((group) => (
                      <div key={group.id}>
                        <p
                          className={`font-mono text-[10px] uppercase tracking-wider mb-2 ${
                            isLightSheet ? 'text-slate-500' : 'text-purple-300'
                          }`}
                        >
                          {group.category}
                        </p>
                        <ul className="space-y-1.5">
                          {group.items.map((item) => (
                            <li key={item.name} className="text-xs flex items-center gap-2">
                              <CheckCircle2
                                className={`h-3.5 w-3.5 shrink-0 ${
                                  isLightSheet ? 'text-blue-600' : 'text-cyan-400'
                                }`}
                              />
                              <span className={isLightSheet ? 'text-slate-800' : 'text-slate-200'}>
                                {item.name}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </section>

                <section
                  className={`rounded-2xl p-5 border ${
                    isLightSheet ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <h3
                    className={`font-display text-xs font-bold uppercase tracking-[0.22em] mb-3 ${
                      isLightSheet ? 'text-blue-800' : 'text-cyan-300'
                    }`}
                  >
                    Interests &amp; Hobbies
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {interests.map((interest) => (
                      <span
                        key={interest}
                        className={`rounded-full px-2.5 py-1 text-[11px] border ${
                          isLightSheet
                            ? 'bg-white border-slate-300 text-slate-700'
                            : 'bg-blue-500/10 border-blue-400/25 text-blue-200'
                        }`}
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </section>

                <section
                  className={`rounded-2xl p-5 border ${
                    isLightSheet
                      ? 'bg-blue-50 border-blue-200'
                      : 'bg-gradient-to-br from-blue-950/50 to-purple-950/40 border-cyan-500/25'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <ShieldCheck
                      className={`h-4 w-4 ${isLightSheet ? 'text-blue-700' : 'text-cyan-300'}`}
                    />
                    <span className="font-mono text-[10px] uppercase tracking-widest font-semibold">
                      Authenticity Note
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed ${isLightSheet ? 'text-slate-700' : 'text-slate-300'}`}>
                    All listed qualifications and certifications are verified documents. Inspect full certificates in the{' '}
                    <Link to="/certificates" className="underline text-cyan-500">
                      Certificates Vault
                    </Link>
                    .
                  </p>
                </section>
              </aside>
            </div>
          </motion.article>
        )}
      </div>
    </div>
  );
};
