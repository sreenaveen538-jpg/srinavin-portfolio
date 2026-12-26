import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Briefcase,
  ChevronDown,
  Code2,
  Cpu,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Rocket,
  Send,
  Shield,
  Sparkles,
  Target,
  Terminal,
  User,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { HeroScene3D } from '../components/HeroScene3D';
import { TiltCard3D } from '../components/TiltCard3D';
import { PdfThumbnail } from '../components/PdfThumbnail';
import { api } from '../lib/api';

const SLIDES = [
  { id: 'home', num: '01', label: 'Home' },
  { id: 'about', num: '02', label: 'About Me' },
  { id: 'education', num: '03', label: 'Education' },
  { id: 'skills', num: '04', label: 'Skills' },
  { id: 'projects', num: '05', label: 'Projects' },
  { id: 'certificates', num: '06', label: 'Certificates' },
  { id: 'resume', num: '07', label: 'Resume' },
  { id: 'goals', num: '08', label: 'Career Goals' },
  { id: 'contact', num: '09', label: 'Contact' },
];

export const HomePage: React.FC = () => {
  const { portfolio, auth, openLoginModal, showToast } = usePortfolio();
  const deckRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [roleIndex, setRoleIndex] = useState(0);

  // Contact form state
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [sending, setSending] = useState(false);

  const typedRoles = portfolio?.profile?.typedRoles?.length
    ? portfolio.profile.typedRoles
    : [
        'Computer Science Student',
        'Future Software Developer',
        'Python Enthusiast',
        'Creative Problem Solver',
      ];

  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % typedRoles.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [typedRoles.length]);

  const scrollToSlide = (idx: number) => {
    const target = Math.max(0, Math.min(SLIDES.length - 1, idx));
    const el = document.getElementById(`slide-${SLIDES[target].id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Track active slide & progress
  useEffect(() => {
    const container = deckRef.current;
    if (!container) return;

    const handleScroll = () => {
      const max = container.scrollHeight - container.clientHeight;
      setScrollProgress(max > 0 ? (container.scrollTop / max) * 100 : 0);

      let bestIdx = 0;
      let bestDist = Infinity;
      SLIDES.forEach((s, i) => {
        const el = document.getElementById(`slide-${s.id}`);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const dist = Math.abs(rect.top);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      });
      setActiveSlide(bestIdx);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  // Keyboard slide navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        scrollToSlide(activeSlide + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        scrollToSlide(activeSlide - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSlide]);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.submitContact(contactForm);
      setContactForm({ name: '', email: '', subject: '', message: '' });
      showToast('Message delivered to R. Srinavin! Thank you for reaching out.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not send message.', 'error');
    } finally {
      setSending(false);
    }
  };

  if (!portfolio) {
    return (
      <div className="min-h-screen bg-[#050816] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-2 border-cyan-400/30 border-t-cyan-400 animate-spin" />
          <span className="font-mono text-xs tracking-widest text-cyan-300">
            INITIALIZING 3D EXPERIENCE...
          </span>
        </div>
      </div>
    );
  }

  const { profile, social, education, skills, interests, projects, certificates, resume, careerGoals } =
    portfolio;

  return (
    <div className="relative bg-[#050816] text-slate-100">
      {/* Top Scroll Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-[2px] z-[60] bg-slate-900/60">
        <div
          className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-400 transition-all duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Right-Edge Slide Navigation Dots */}
      <aside className="hidden lg:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col gap-3">
        {SLIDES.map((s, idx) => {
          const active = activeSlide === idx;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollToSlide(idx)}
              className="group flex items-center justify-end gap-2.5 focus:outline-none"
              aria-label={`Jump to ${s.label}`}
            >
              <span
                className={`font-mono text-[10px] tracking-wider uppercase transition-all px-2 py-0.5 rounded-full ${
                  active
                    ? 'opacity-100 text-cyan-200 bg-slate-900/80 border border-cyan-500/30'
                    : 'opacity-0 group-hover:opacity-100 text-slate-400 bg-slate-900/60'
                }`}
              >
                {s.num} {s.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  active
                    ? 'h-3.5 w-3.5 bg-gradient-to-tr from-blue-500 to-cyan-300 shadow-glow-cyan'
                    : 'h-2 w-2 bg-slate-600 group-hover:bg-blue-400'
                }`}
              />
            </button>
          );
        })}
      </aside>

      {/* Main Slide Deck */}
      <div ref={deckRef} className="slide-deck">
        {/* ================= 01. HERO ================= */}
        <section
          id="slide-home"
          className="slide-section relative flex items-center overflow-hidden cyber-grid spotlight-bg pt-20 pb-12"
        >
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#050816]" />
          <div className="mx-auto max-w-7xl w-full px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            {/* Hero Copy */}
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: 'easeOut' }}
              className="lg:col-span-6 space-y-5"
            >
              <div className="inline-flex items-center gap-2 rounded-full glass-panel px-4 py-1.5 border border-cyan-400/30">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan-200">
                  {profile.availabilityLabel || 'B.Sc. Computer Science · Coimbatore'}
                </span>
              </div>

              <div className="space-y-1.5">
                <p className="font-mono text-sm tracking-[0.28em] text-blue-300 uppercase">
                  HELLO, I&apos;M
                </p>
                <h1 className="font-display text-5xl sm:text-6xl xl:text-7xl font-bold tracking-tight leading-[1.03]">
                  <span className="text-gradient-electric">{profile.fullName.toUpperCase()}</span>
                </h1>
                <p className="font-display text-lg sm:text-xl font-semibold tracking-[0.14em] text-purple-300 uppercase pt-1">
                  {profile.roleTitle}
                </p>
              </div>

              <p className="text-lg sm:text-xl text-slate-300 font-light max-w-xl">
                &ldquo;{profile.subtitle}&rdquo;
              </p>

              {/* Animated Role Ticker */}
              <div className="h-8 flex items-center gap-2.5 font-mono text-sm text-cyan-300">
                <Terminal className="h-4 w-4 text-purple-400 shrink-0" />
                <span className="text-slate-500">&gt;</span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={roleIndex}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.35 }}
                    className="text-cyan-200"
                  >
                    {typedRoles[roleIndex]}
                  </motion.span>
                </AnimatePresence>
                <span className="inline-block w-2 h-4 bg-cyan-400 animate-pulse" />
              </div>

              {/* Hero CTAs */}
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => scrollToSlide(1)}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-3 text-xs sm:text-sm font-semibold tracking-wider uppercase text-white shadow-glow hover:brightness-110 active:scale-[0.98] transition-all"
                >
                  Explore My Portfolio
                  <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  to="/resume"
                  className="inline-flex items-center gap-2 rounded-full glass-panel gradient-border px-5 py-3 text-xs sm:text-sm font-semibold tracking-wider uppercase text-cyan-100 hover:bg-white/10 transition-all"
                >
                  <Download className="h-4 w-4 text-cyan-400" />
                  Download Resume
                </Link>
                <button
                  type="button"
                  onClick={() => scrollToSlide(8)}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-700 hover:border-purple-400/60 px-5 py-3 text-xs sm:text-sm font-semibold tracking-wider uppercase text-slate-200 hover:text-white transition-all"
                >
                  Contact Me
                </button>
              </div>

              {/* Quick verified metrics */}
              <div className="grid grid-cols-3 gap-3 pt-4 max-w-md">
                <div className="glass-panel rounded-2xl p-3 text-center">
                  <p className="font-display text-2xl font-bold text-cyan-300">
                    {certificates.length}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Certificates
                  </p>
                </div>
                <div className="glass-panel rounded-2xl p-3 text-center">
                  <p className="font-display text-2xl font-bold text-purple-300">87.4%</p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    NCVRT Grade A
                  </p>
                </div>
                <div className="glass-panel rounded-2xl p-3 text-center">
                  <p className="font-display text-2xl font-bold text-blue-300">2nd Yr</p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    B.Sc. CS
                  </p>
                </div>
              </div>
            </motion.div>

            {/* 3D Interactive Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.95, ease: 'easeOut' }}
              className="lg:col-span-6 h-[360px] sm:h-[460px] lg:h-[580px] relative"
            >
              <div className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-blue-600/20 via-purple-600/15 to-cyan-500/20 blur-3xl" />
              <HeroScene3D />

              {/* Floating glass HUD badges */}
              <div className="hidden sm:flex absolute top-8 left-2 glass-panel rounded-2xl px-3.5 py-2 items-center gap-2 border border-cyan-500/25 animate-float">
                <Code2 className="h-4 w-4 text-cyan-400" />
                <span className="font-mono text-[11px] text-slate-200">Python · Java · Web</span>
              </div>
              <div
                className="hidden sm:flex absolute bottom-10 right-2 glass-panel rounded-2xl px-3.5 py-2 items-center gap-2 border border-purple-500/25 animate-float"
                style={{ animationDelay: '1.6s' }}
              >
                <Shield className="h-4 w-4 text-purple-400" />
                <span className="font-mono text-[11px] text-slate-200">Cybersecurity & AI</span>
              </div>
            </motion.div>
          </div>

          {/* Animated Scroll Indicator */}
          <button
            type="button"
            onClick={() => scrollToSlide(1)}
            className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1 text-slate-400 hover:text-cyan-300 transition-colors"
            aria-label="Scroll down"
          >
            <span className="font-mono text-[10px] tracking-[0.28em] uppercase">Scroll</span>
            <ChevronDown className="h-5 w-5 animate-bounce text-cyan-400" />
          </button>
        </section>

        {/* ================= 02. ABOUT ME ================= */}
        <section
          id="slide-about"
          className="slide-section relative flex items-center py-24 px-5 sm:px-8 spotlight-bg"
        >
          <div className="mx-auto max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* 3D Portrait Card */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65 }}
              className="lg:col-span-5 flex justify-center"
            >
              <TiltCard3D intensity={12} className="w-full max-w-sm rounded-3xl glass-panel-strong gradient-border p-3">
                <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-[3/4]">
                  <img
                    src={profile.photoUrl}
                    alt={profile.fullName}
                    className="h-full w-full object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050816] via-[#050816]/75 to-transparent p-5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-cyan-300">
                      {profile.yearLabel} · {profile.educationSummary}
                    </p>
                    <h3 className="font-display text-2xl font-bold text-white mt-0.5">
                      {profile.fullName}
                    </h3>
                    <p className="text-xs text-slate-300 flex items-center gap-1.5 mt-1">
                      <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                      {profile.location}
                    </p>
                  </div>
                </div>

                {/* Floating card footer chips */}
                <div className="grid grid-cols-2 gap-2 mt-3">
                  <div className="rounded-xl bg-slate-900/80 border border-slate-800 px-3 py-2">
                    <p className="font-mono text-[10px] text-slate-400 uppercase">Campus</p>
                    <p className="text-xs font-medium text-white truncate">VLBJCAS Coimbatore</p>
                  </div>
                  <div className="rounded-xl bg-slate-900/80 border border-slate-800 px-3 py-2">
                    <p className="font-mono text-[10px] text-slate-400 uppercase">Focus</p>
                    <p className="text-xs font-medium text-cyan-300 truncate">Software Dev</p>
                  </div>
                </div>
              </TiltCard3D>
            </motion.div>

            {/* About Copy & Info Panel */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65 }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <p className="font-mono text-xs tracking-[0.28em] text-cyan-400 uppercase mb-2">
                  02 / Profile Dossier
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-bold text-white">
                  ABOUT <span className="text-gradient">ME</span>
                </h2>
                <p className="text-base text-purple-200/90 mt-2 font-medium">
                  {profile.aboutHeadline}
                </p>
              </div>

              <div className="glass-panel rounded-3xl p-6 space-y-3.5 text-slate-300 leading-relaxed text-[15px]">
                {profile.aboutParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {/* Personal Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { icon: User, label: 'Full Name', value: profile.fullName },
                  { icon: GraduationCap, label: 'Degree', value: `${profile.educationSummary} (${profile.yearLabel})` },
                  { icon: Briefcase, label: 'College', value: profile.college },
                  { icon: MapPin, label: 'Location', value: profile.location },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="glass-panel rounded-2xl px-4 py-3 flex items-start gap-3">
                    <span className="p-2 rounded-xl bg-blue-500/15 text-cyan-300 border border-cyan-500/20">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                        {label}
                      </p>
                      <p className="text-sm font-medium text-white">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Interests Preview */}
              <div className="flex flex-wrap gap-2">
                {interests.map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-slate-900/75 border border-indigo-500/25 px-3.5 py-1.5 text-xs text-blue-200 hover:border-cyan-400/50 transition-colors"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* ================= 03. EDUCATION JOURNEY ================= */}
        <section
          id="slide-education"
          className="slide-section relative flex items-center py-24 px-5 sm:px-8 cyber-grid"
        >
          <div className="mx-auto max-w-6xl w-full">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="text-center mb-12"
            >
              <p className="font-mono text-xs tracking-[0.28em] text-purple-300 uppercase mb-2">
                03 / Academic Timeline
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-white">
                EDUCATION <span className="text-gradient">JOURNEY</span>
              </h2>
              <p className="text-slate-400 text-sm mt-2 max-w-xl mx-auto">
                Step-by-step learning milestones from foundational schooling to B.Sc. Computer Science.
              </p>
            </motion.div>

            <div className="relative">
              {/* Glowing central vertical timeline line */}
              <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-gradient-to-b from-blue-500 via-purple-500 to-cyan-400 opacity-50" />

              <div className="space-y-6">
                {education.map((item, idx) => {
                  const leftSide = idx % 2 === 0;
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ delay: idx * 0.08 }}
                      className={`relative md:grid md:grid-cols-2 md:gap-10 items-center`}
                    >
                      {/* Center Node */}
                      <span
                        className={`hidden md:flex absolute left-1/2 -translate-x-1/2 h-4 w-4 rounded-full items-center justify-center ring-4 ring-[#050816] ${
                          item.current
                            ? 'bg-cyan-400 shadow-glow-cyan'
                            : item.needsUpdate
                            ? 'bg-amber-400/80'
                            : 'bg-purple-500 shadow-glow-purple'
                        }`}
                      />

                      <div className={leftSide ? 'md:pr-4' : 'md:col-start-2 md:pl-4'}>
                        <TiltCard3D
                          intensity={8}
                          className={`glass-panel rounded-3xl p-6 border transition-all ${
                            item.current
                              ? 'border-cyan-400/45 shadow-glow'
                              : item.needsUpdate
                              ? 'border-dashed border-amber-400/35'
                              : 'border-slate-700/60 hover:border-purple-400/45'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span
                              className={`font-mono text-[10px] tracking-[0.22em] uppercase px-2.5 py-1 rounded-full ${
                                item.current
                                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/30'
                                  : item.needsUpdate
                                  ? 'bg-amber-500/15 text-amber-200 border border-amber-400/30'
                                  : 'bg-purple-500/15 text-purple-200 border border-purple-400/30'
                              }`}
                            >
                              {item.stage}
                            </span>
                            <span className="font-mono text-[11px] text-slate-400">
                              {item.period}
                            </span>
                          </div>
                          <h3 className="font-display text-xl font-bold text-white">
                            {item.classes}
                          </h3>
                          <p className="text-sm font-medium text-blue-300 mt-1 flex items-center gap-1.5">
                            <GraduationCap className="h-4 w-4 text-cyan-400 shrink-0" />
                            <span>{item.institution}</span>
                          </p>
                          <p className="text-xs sm:text-sm text-slate-400 mt-2.5 leading-relaxed">
                            {item.description}
                          </p>
                        </TiltCard3D>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ================= 04. TECHNICAL SKILLS ================= */}
        <section
          id="slide-skills"
          className="slide-section relative flex items-center py-24 px-5 sm:px-8 spotlight-bg"
        >
          <div className="mx-auto max-w-7xl w-full">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12"
            >
              <div>
                <p className="font-mono text-xs tracking-[0.28em] text-cyan-400 uppercase mb-2">
                  04 / Capabilities Matrix
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-bold text-white">
                  TECHNICAL <span className="text-gradient">SKILLS</span>
                </h2>
              </div>
              <p className="text-sm text-slate-400 max-w-md">
                Combining computer science coursework, programming interests, and verified certifications in hardware, networking, security, AI, and analytics.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {skills.map((group, gIdx) => {
                const accentIcon =
                  group.accent === 'purple' ? Shield : group.accent === 'cyan' ? Cpu : Code2;
                const Icon = accentIcon;
                const ringClass =
                  group.accent === 'purple'
                    ? 'text-purple-300 bg-purple-500/15 border-purple-400/30'
                    : group.accent === 'cyan'
                    ? 'text-cyan-300 bg-cyan-500/15 border-cyan-400/30'
                    : 'text-blue-300 bg-blue-500/15 border-blue-400/30';
                const badgeClass =
                  group.accent === 'purple'
                    ? 'bg-purple-500/10 text-purple-200 border-purple-500/25'
                    : group.accent === 'cyan'
                    ? 'bg-cyan-500/10 text-cyan-200 border-cyan-500/25'
                    : 'bg-blue-500/10 text-blue-200 border-blue-500/25';

                return (
                  <motion.div
                    key={group.id}
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ delay: gIdx * 0.1 }}
                  >
                    <TiltCard3D intensity={9} className="h-full glass-panel rounded-3xl p-6 border border-slate-700/60 hover:border-cyan-400/40 transition-colors">
                      <div className="flex items-center gap-3 mb-5">
                        <span className={`p-3 rounded-2xl border ${ringClass}`}>
                          <Icon className="h-5 w-5" />
                        </span>
                        <h3 className="font-display text-lg font-bold text-white">
                          {group.category}
                        </h3>
                      </div>

                      <div className="space-y-3">
                        {group.items.map((skill) => (
                          <div
                            key={skill.name}
                            className="rounded-2xl bg-slate-950/55 border border-slate-800/80 p-3.5 hover:border-slate-600/80 transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium text-sm text-white">{skill.name}</span>
                              <span
                                className={`font-mono text-[10px] rounded-full px-2 py-0.5 border whitespace-nowrap ${badgeClass}`}
                              >
                                {skill.level}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 mt-1">{skill.focus}</p>
                          </div>
                        ))}
                      </div>
                    </TiltCard3D>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= 05. PROJECTS ================= */}
        <section
          id="slide-projects"
          className="slide-section relative flex items-center py-24 px-5 sm:px-8 cyber-grid"
        >
          <div className="mx-auto max-w-7xl w-full">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12"
            >
              <div>
                <p className="font-mono text-xs tracking-[0.28em] text-purple-300 uppercase mb-2">
                  05 / Engineering Showcase
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-bold text-white">
                  FEATURED <span className="text-gradient">PROJECTS</span>
                </h2>
              </div>
              <a
                href={social.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full glass-panel px-5 py-2.5 text-xs font-mono text-cyan-200 hover:border-cyan-400/50 transition-all self-start"
              >
                <Github className="h-4 w-4" />
                github.com/{social.githubHandle}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </motion.div>

            {projects.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="glass-panel-strong gradient-border rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden"
              >
                <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-56 w-96 rounded-full bg-blue-600/20 blur-3xl" />
                <div className="relative mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-600/30 to-purple-600/30 border border-cyan-400/30 flex items-center justify-center mb-5 shadow-glow">
                  <FolderGit2 className="h-8 w-8 text-cyan-300" />
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Project Vault Ready for Launch
                </h3>
                <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto mt-3 leading-relaxed">
                  No fabricated projects are displayed here. As {profile.fullName} builds new software, web, Python, and Java projects, they can be published directly through the Owner ID Studio or explored on GitHub.
                </p>
                <div className="flex flex-wrap justify-center gap-3 mt-7">
                  <a
                    href={social.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-glow hover:brightness-110 transition-all"
                  >
                    <Github className="h-4 w-4" />
                    Visit GitHub Profile
                  </a>
                  {auth.authenticated ? (
                    <Link
                      to="/admin"
                      className="inline-flex items-center gap-2 rounded-full glass-panel border border-cyan-400/35 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-cyan-200 hover:bg-cyan-500/10"
                    >
                      Add First Project in Studio
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={openLoginModal}
                      className="inline-flex items-center gap-2 rounded-full glass-panel border border-slate-700 hover:border-cyan-400/40 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-cyan-200 transition-colors"
                    >
                      Owner: Add Projects
                    </button>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((proj) => (
                  <TiltCard3D
                    key={proj.id}
                    intensity={9}
                    className="glass-panel rounded-3xl overflow-hidden border border-slate-700/70 flex flex-col"
                  >
                    {proj.imageUrl ? (
                      <img
                        src={proj.imageUrl}
                        alt={proj.title}
                        className="h-44 w-full object-cover"
                      />
                    ) : (
                      <div className="h-36 w-full bg-gradient-to-br from-blue-900/50 via-purple-900/40 to-cyan-900/40 flex items-center justify-center">
                        <Code2 className="h-10 w-10 text-cyan-300/70" />
                      </div>
                    )}
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                          {proj.category}
                        </span>
                        <span className="text-[10px] font-mono rounded-full bg-purple-500/15 border border-purple-400/25 px-2 py-0.5 text-purple-200">
                          {proj.status}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-white">{proj.title}</h3>
                      <p className="text-xs text-slate-300 mt-1.5 flex-1 leading-relaxed">
                        {proj.description || proj.tagline}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {proj.techStack.map((t) => (
                          <span
                            key={t}
                            className="text-[10px] font-mono rounded-md bg-slate-900 border border-slate-700 px-2 py-0.5 text-blue-200"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-3 mt-4 pt-3 border-t border-slate-800/80">
                        {proj.repoUrl && (
                          <a
                            href={proj.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-cyan-300 hover:underline flex items-center gap-1"
                          >
                            <Github className="h-3.5 w-3.5" /> Code
                          </a>
                        )}
                        {proj.liveUrl && (
                          <a
                            href={proj.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-purple-300 hover:underline flex items-center gap-1"
                          >
                            <ExternalLink className="h-3.5 w-3.5" /> Live
                          </a>
                        )}
                      </div>
                    </div>
                  </TiltCard3D>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ================= 06. CERTIFICATIONS PREVIEW ================= */}
        <section
          id="slide-certificates"
          className="slide-section relative flex items-center py-24 px-5 sm:px-8 spotlight-bg"
        >
          <div className="mx-auto max-w-7xl w-full">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10"
            >
              <div>
                <p className="font-mono text-xs tracking-[0.28em] text-cyan-400 uppercase mb-2">
                  06 / Verified Credentials
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-bold text-white">
                  MY <span className="text-gradient">CERTIFICATIONS</span>
                </h2>
                <p className="text-sm text-slate-400 mt-2">
                  {certificates.length} authentic certificates verified across NCVRT, NIELIT, NASSCOM, Tech Mahindra Foundation, and Cursa.
                </p>
              </div>
              <Link
                to="/certificates"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-glow-cyan hover:brightness-110 transition-all self-start"
              >
                <Award className="h-4 w-4" />
                Open Certificates Vault
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {certificates.slice(0, 6).map((cert, idx) => (
                <motion.div
                  key={cert.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.06 }}
                >
                  <Link to="/certificates" className="block h-full group">
                    <TiltCard3D
                      intensity={8}
                      className="h-full glass-panel rounded-3xl overflow-hidden border border-slate-700/60 group-hover:border-cyan-400/50 transition-all flex flex-col"
                    >
                      <div className="relative h-44 bg-slate-900 overflow-hidden">
                        {cert.fileType === 'pdf' ? (
                          <PdfThumbnail
                            url={cert.fileUrl}
                            alt={cert.title}
                            className="h-full w-full p-2"
                          />
                        ) : (
                          <img
                            src={cert.fileUrl}
                            alt={cert.title}
                            className="h-full w-full object-contain bg-white p-1"
                            loading="lazy"
                          />
                        )}
                        <span className="absolute top-2.5 right-2.5 rounded-full bg-[#050816]/85 border border-cyan-400/40 px-2.5 py-0.5 font-mono text-[10px] text-cyan-200 backdrop-blur">
                          {cert.category}
                        </span>
                      </div>
                      <div className="p-4 flex-1 flex flex-col">
                        <h3 className="font-display font-bold text-base text-white group-hover:text-cyan-200 transition-colors line-clamp-2">
                          {cert.title}
                        </h3>
                        <p className="text-xs text-blue-300 mt-1 line-clamp-1">{cert.issuer}</p>
                        <div className="flex items-center justify-between mt-auto pt-3 text-[11px] font-mono text-slate-400 border-t border-slate-800/80">
                          <span>{cert.grade || cert.duration || 'Verified'}</span>
                          <span className="text-cyan-300">{cert.issueDate}</span>
                        </div>
                      </div>
                    </TiltCard3D>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 07. RESUME PREVIEW ================= */}
        <section
          id="slide-resume"
          className="slide-section relative flex items-center py-24 px-5 sm:px-8 cyber-grid"
        >
          <div className="mx-auto max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              className="lg:col-span-6 space-y-5"
            >
              <p className="font-mono text-xs tracking-[0.28em] text-purple-300 uppercase">
                07 / Executive Dossier
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-white">
                INTERACTIVE <span className="text-gradient">RESUME</span>
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                {resume.summary}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/resume"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-glow hover:brightness-110 transition-all"
                >
                  <FileText className="h-4 w-4" />
                  Open Dedicated Resume Page
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {resume.pdfUrl && (
                  <a
                    href={resume.pdfUrl}
                    download
                    className="inline-flex items-center gap-2 rounded-full glass-panel border border-cyan-400/35 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-cyan-200 hover:bg-cyan-500/10"
                  >
                    <Download className="h-4 w-4" />
                    Download PDF
                  </a>
                )}
              </div>
              <p className="font-mono text-[11px] text-slate-400">
                Status:{' '}
                <span className="text-cyan-300">
                  {resume.pdfUrl ? 'Custom PDF Uploaded by Owner' : 'Live Interactive Auto-Generated CV'}
                </span>{' '}
                · {resume.versionLabel}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              className="lg:col-span-6"
            >
              <Link to="/resume" className="block group">
                <TiltCard3D
                  intensity={10}
                  className="glass-panel-strong gradient-border rounded-3xl p-6 sm:p-8 shadow-2xl"
                >
                  <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-5">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={profile.photoUrl}
                        alt={profile.fullName}
                        className="h-14 w-14 rounded-2xl object-cover object-top ring-2 ring-cyan-400/50"
                      />
                      <div>
                        <h3 className="font-display text-xl font-bold text-white">
                          {profile.fullName}
                        </h3>
                        <p className="text-xs text-cyan-300 font-mono">
                          {profile.educationSummary} · {profile.yearLabel}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-1 font-mono text-[10px] text-emerald-300">
                      LIVE CV
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 my-5">
                    <div className="rounded-2xl bg-slate-900/70 p-3 border border-slate-800">
                      <p className="font-mono text-[10px] text-slate-400 uppercase">Certifications</p>
                      <p className="font-display text-lg font-bold text-white mt-0.5">
                        {certificates.length} Verified
                      </p>
                    </div>
                    <div className="rounded-2xl bg-slate-900/70 p-3 border border-slate-800">
                      <p className="font-mono text-[10px] text-slate-400 uppercase">Highlight</p>
                      <p className="font-display text-lg font-bold text-cyan-300 mt-0.5">
                        Grade A · 87.4%
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                      Included Sections
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {['Profile Summary', 'Education Timeline', 'Skills Matrix', 'Verified Certificates', 'Contact Links', 'Print / A4 Ready'].map(
                        (tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-blue-500/10 border border-blue-400/25 px-2.5 py-1 text-[11px] text-blue-200"
                          >
                            {tag}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                </TiltCard3D>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* ================= 08. CAREER GOALS ================= */}
        <section
          id="slide-goals"
          className="slide-section relative flex items-center py-24 px-5 sm:px-8 spotlight-bg"
        >
          <div className="mx-auto max-w-7xl w-full">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="text-center mb-12"
            >
              <p className="font-mono text-xs tracking-[0.28em] text-cyan-400 uppercase mb-2">
                08 / Future Vision
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-white">
                CAREER <span className="text-gradient">GOALS</span>
              </h2>
              <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto mt-3">
                To become a skilled professional software developer and build innovative applications, websites, and software solutions.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {careerGoals.map((goal, idx) => {
                const icons = [Target, Sparkles, Rocket];
                const Icon = icons[idx % icons.length];
                return (
                  <motion.div
                    key={goal.id}
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <TiltCard3D
                      intensity={10}
                      className="h-full glass-panel rounded-3xl p-7 border border-slate-700/60 hover:border-purple-400/45 flex flex-col"
                    >
                      <div className="flex items-center justify-between mb-5">
                        <span className="p-3 rounded-2xl bg-gradient-to-br from-blue-600/25 to-purple-600/25 border border-cyan-400/30 text-cyan-300">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-purple-300">
                          {goal.phase}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-white mb-2.5">
                        {goal.title}
                      </h3>
                      <p className="text-sm text-slate-300 leading-relaxed flex-1">
                        {goal.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-5 pt-4 border-t border-slate-800/80">
                        {goal.focusAreas.map((f) => (
                          <span
                            key={f}
                            className="font-mono text-[10px] rounded-full bg-slate-900 border border-slate-700/80 px-2.5 py-1 text-cyan-200"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    </TiltCard3D>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= 09. CONTACT ================= */}
        <section
          id="slide-contact"
          className="slide-section relative flex items-center py-24 px-5 sm:px-8 cyber-grid"
        >
          <div className="mx-auto max-w-6xl w-full">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="text-center mb-12"
            >
              <p className="font-mono text-xs tracking-[0.28em] text-purple-300 uppercase mb-2">
                09 / Get In Touch
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-white">
                LET&apos;S <span className="text-gradient">CONNECT</span>
              </h2>
              <p className="text-slate-400 text-sm mt-2">
                Reach out for software development discussions, collaborations, or internship opportunities.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Direct Contact Cards */}
              <div className="lg:col-span-5 space-y-3.5">
                {[
                  {
                    icon: Mail,
                    label: 'Email',
                    value: social.email,
                    href: `mailto:${social.email}`,
                    accent: 'text-cyan-300',
                  },
                  {
                    icon: Phone,
                    label: 'Phone',
                    value: social.phone,
                    href: `tel:${social.phone.replace(/\s+/g, '')}`,
                    accent: 'text-emerald-300',
                  },
                  {
                    icon: Github,
                    label: 'GitHub',
                    value: social.githubHandle,
                    href: social.githubUrl,
                    accent: 'text-blue-300',
                  },
                  {
                    icon: Linkedin,
                    label: 'LinkedIn',
                    value: social.linkedinName,
                    href: social.linkedinUrl,
                    accent: 'text-purple-300',
                  },
                  {
                    icon: MapPin,
                    label: 'Location',
                    value: social.location,
                    href: '',
                    accent: 'text-sky-300',
                  },
                ].map(({ icon: Icon, label, value, href, accent }) => {
                  const content = (
                    <div className="glass-panel rounded-2xl p-4 flex items-center gap-4 hover:border-cyan-400/45 transition-all group">
                      <span className={`p-3 rounded-xl bg-slate-900/90 border border-slate-700/80 ${accent}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                          {label}
                        </p>
                        <p className="text-sm font-medium text-white truncate group-hover:text-cyan-200 transition-colors">
                          {value}
                        </p>
                      </div>
                      {href && <ExternalLink className="h-4 w-4 text-slate-500 group-hover:text-cyan-300" />}
                    </div>
                  );
                  return href ? (
                    <a
                      key={label}
                      href={href}
                      target={href.startsWith('http') ? '_blank' : undefined}
                      rel={href.startsWith('http') ? 'noreferrer' : undefined}
                      className="block"
                    >
                      {content}
                    </a>
                  ) : (
                    <div key={label}>{content}</div>
                  );
                })}
              </div>

              {/* Contact Message Form */}
              <div className="lg:col-span-7">
                <form
                  onSubmit={handleContactSubmit}
                  className="glass-panel-strong gradient-border rounded-3xl p-6 sm:p-8 space-y-4"
                >
                  <h3 className="font-display text-2xl font-bold text-white mb-1">
                    Send a Direct Message
                  </h3>
                  <p className="text-xs text-slate-400 mb-3">
                    Messages are securely stored in {profile.fullName}&apos;s Owner ID Inbox.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-300 mb-1.5">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                        placeholder="Recruiter / Friend name"
                        className="w-full rounded-xl bg-slate-950/70 border border-slate-700/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-300 mb-1.5">
                        Your Email
                      </label>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                        placeholder="you@company.com"
                        className="w-full rounded-xl bg-slate-950/70 border border-slate-700/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-300 mb-1.5">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={contactForm.subject}
                      onChange={(e) => setContactForm((p) => ({ ...p, subject: e.target.value }))}
                      placeholder="Internship / Collaboration / Hello"
                      className="w-full rounded-xl bg-slate-950/70 border border-slate-700/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-300 mb-1.5">
                      Message
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                      placeholder="Write your message here..."
                      className="w-full rounded-xl bg-slate-950/70 border border-slate-700/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 py-3.5 text-xs font-semibold uppercase tracking-widest text-white shadow-glow hover:brightness-110 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    <Send className="h-4 w-4" />
                    {sending ? 'Sending Message...' : 'Send Message'}
                  </button>
                </form>
              </div>
            </div>

            {/* Footer */}
            <footer className="mt-14 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 font-mono">
              <p>
                © {new Date().getFullYear()} {profile.displayName} · {profile.fullName}
              </p>
              <div className="flex items-center gap-4">
                <Link to="/certificates" className="hover:text-cyan-300 transition-colors">
                  Certificates
                </Link>
                <Link to="/resume" className="hover:text-cyan-300 transition-colors">
                  Resume
                </Link>
                <button
                  type="button"
                  onClick={openLoginModal}
                  className="hover:text-purple-300 transition-colors"
                >
                  Owner ID
                </button>
              </div>
            </footer>
          </div>
        </section>
      </div>
    </div>
  );
};
