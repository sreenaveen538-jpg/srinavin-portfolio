import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  Camera,
  Check,
  FileText,
  FolderGit2,
  GraduationCap,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { api } from '../lib/api';
import { PdfThumbnail } from '../components/PdfThumbnail';
import type { CertificateItem, ContactMessage, EducationItem, ProjectItem } from '../types/portfolio';

type AdminTab =
  | 'certificates'
  | 'resume'
  | 'profile'
  | 'education'
  | 'skills'
  | 'projects'
  | 'inbox'
  | 'security';

export const AdminPage: React.FC = () => {
  const { portfolio, auth, openLoginModal, logout, setPortfolioData, refreshAuth, showToast } =
    usePortfolio();
  const navigate = useNavigate();
  const [tab, setTab] = useState<AdminTab>('certificates');

  // Certificate form state
  const [certEditingId, setCertEditingId] = useState<string | null>(null);
  const [certForm, setCertForm] = useState({
    title: '',
    subtitle: 'Certificate of Completion',
    issuer: '',
    platform: '',
    category: 'Cybersecurity',
    issueDate: '',
    duration: '',
    credentialId: '',
    grade: '',
    description: '',
    skills: '',
    highlights: '',
  });
  const [certFile, setCertFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  // Resume state
  const [resumeMeta, setResumeMeta] = useState({
    headline: '',
    summary: '',
    versionLabel: '',
  });
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  // Profile state
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    displayName: '',
    roleTitle: '',
    subtitle: '',
    college: '',
    yearLabel: '',
    location: '',
    availabilityLabel: '',
    aboutHeadline: '',
    aboutText: '',
    email: '',
    phone: '',
    githubHandle: '',
    githubUrl: '',
    linkedinName: '',
    linkedinUrl: '',
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  // Education state
  const [eduList, setEduList] = useState<EducationItem[]>([]);

  // Interests state
  const [interestsText, setInterestsText] = useState('');

  // Project form state
  const [projForm, setProjForm] = useState({
    title: '',
    tagline: '',
    description: '',
    category: 'Web App',
    status: 'Completed',
    techStack: '',
    repoUrl: '',
    liveUrl: '',
  });
  const [projImage, setProjImage] = useState<File | null>(null);

  // Messages inbox
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  // Security credentials
  const [credForm, setCredForm] = useState({
    currentPassword: '',
    newUsername: '',
    newPassword: '',
  });

  useEffect(() => {
    if (!portfolio) return;
    setResumeMeta({
      headline: portfolio.resume.headline || '',
      summary: portfolio.resume.summary || '',
      versionLabel: portfolio.resume.versionLabel || '',
    });
    setProfileForm({
      fullName: portfolio.profile.fullName || '',
      displayName: portfolio.profile.displayName || '',
      roleTitle: portfolio.profile.roleTitle || '',
      subtitle: portfolio.profile.subtitle || '',
      college: portfolio.profile.college || '',
      yearLabel: portfolio.profile.yearLabel || '',
      location: portfolio.profile.location || '',
      availabilityLabel: portfolio.profile.availabilityLabel || '',
      aboutHeadline: portfolio.profile.aboutHeadline || '',
      aboutText: (portfolio.profile.aboutParagraphs || []).join('\n\n'),
      email: portfolio.social.email || '',
      phone: portfolio.social.phone || '',
      githubHandle: portfolio.social.githubHandle || '',
      githubUrl: portfolio.social.githubUrl || '',
      linkedinName: portfolio.social.linkedinName || '',
      linkedinUrl: portfolio.social.linkedinUrl || '',
    });
    setEduList(portfolio.education || []);
    setInterestsText((portfolio.interests || []).join(', '));
  }, [portfolio]);

  useEffect(() => {
    if (auth.authenticated && tab === 'inbox') {
      api
        .getMessages()
        .then(setMessages)
        .catch(() => showToast('Could not load inbox messages.', 'error'));
    }
  }, [auth.authenticated, tab, showToast]);

  // Access Denied Gate for visitors
  if (!auth.authenticated) {
    return (
      <div className="min-h-screen bg-[#050816] text-slate-100 flex items-center justify-center p-6 cyber-grid spotlight-bg">
        <div className="max-w-md w-full glass-panel-strong gradient-border rounded-3xl p-8 text-center">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-purple-600/20 border border-purple-400/35 flex items-center justify-center mb-4 shadow-glow-purple">
            <Lock className="h-8 w-8 text-purple-300" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Owner ID Required</h1>
          <p className="text-sm text-slate-400 mt-2 mb-6">
            This studio is restricted strictly to the portfolio owner to manage certificates, resume PDF, profile photo, and personal details.
          </p>
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={openLoginModal}
              className="w-full rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 py-3 text-sm font-semibold text-white shadow-glow hover:brightness-110 transition-all"
            >
              Sign In With Owner ID
            </button>
            <Link
              to="/"
              className="w-full rounded-xl border border-slate-700 py-2.5 text-sm text-slate-300 hover:text-white hover:border-cyan-400/40 transition-colors"
            >
              Return to Portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!portfolio) return null;

  const resetCertForm = () => {
    setCertEditingId(null);
    setCertForm({
      title: '',
      subtitle: 'Certificate of Completion',
      issuer: '',
      platform: '',
      category: 'Cybersecurity',
      issueDate: '',
      duration: '',
      credentialId: '',
      grade: '',
      description: '',
      skills: '',
      highlights: '',
    });
    setCertFile(null);
  };

  const loadCertForEdit = (c: CertificateItem) => {
    setCertEditingId(c.id);
    setCertForm({
      title: c.title,
      subtitle: c.subtitle,
      issuer: c.issuer,
      platform: c.platform,
      category: c.category,
      issueDate: c.issueDate,
      duration: c.duration,
      credentialId: c.credentialId,
      grade: c.grade,
      description: c.description,
      skills: (c.skills || []).join(', '),
      highlights: (c.highlights || []).join('\n'),
    });
    setCertFile(null);
  };

  const handleSaveCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certEditingId && !certFile) {
      showToast('Please attach a certificate PDF or image file.', 'error');
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      Object.entries(certForm).forEach(([k, v]) => {
        if (k === 'skills') {
          fd.append(
            'skills',
            JSON.stringify(
              v
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            )
          );
        } else if (k === 'highlights') {
          fd.append(
            'highlights',
            JSON.stringify(
              v
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean)
            )
          );
        } else {
          fd.append(k, v);
        }
      });
      if (certFile) fd.append('file', certFile);

      const res = certEditingId
        ? await api.updateCertificate(certEditingId, fd)
        : await api.createCertificate(fd);
      setPortfolioData(res.portfolio);
      resetCertForm();
      showToast(certEditingId ? 'Certificate updated!' : 'New certificate published!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save certificate.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCertificate = async (id: string) => {
    if (!window.confirm('Delete this certificate permanently?')) return;
    try {
      const res = await api.deleteCertificate(id);
      setPortfolioData(res.portfolio);
      showToast('Certificate deleted.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete.', 'error');
    }
  };

  const handleSaveResume = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('headline', resumeMeta.headline);
      fd.append('summary', resumeMeta.summary);
      fd.append('versionLabel', resumeMeta.versionLabel);
      if (resumeFile) fd.append('file', resumeFile);
      const res = await api.uploadResume(fd);
      setPortfolioData(res.portfolio);
      setResumeFile(null);
      showToast(resumeFile ? 'Resume PDF uploaded & updated live!' : 'Resume metadata saved!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update resume.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveResumePdf = async () => {
    if (!window.confirm('Remove the uploaded Resume PDF and switch to auto-generated CV?')) return;
    try {
      const res = await api.deleteResumeFile();
      setPortfolioData(res.portfolio);
      showToast('Uploaded PDF removed.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to remove PDF.', 'error');
    }
  };

  const handleUploadPhoto = async () => {
    if (!photoFile) return;
    setBusy(true);
    try {
      const res = await api.uploadProfilePhoto(photoFile);
      setPortfolioData(res.portfolio);
      setPhotoFile(null);
      showToast('Profile photograph updated everywhere!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to upload photo.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const updated = await api.updatePortfolio({
        profile: {
          ...portfolio.profile,
          fullName: profileForm.fullName,
          displayName: profileForm.displayName,
          roleTitle: profileForm.roleTitle,
          subtitle: profileForm.subtitle,
          college: profileForm.college,
          yearLabel: profileForm.yearLabel,
          location: profileForm.location,
          availabilityLabel: profileForm.availabilityLabel,
          aboutHeadline: profileForm.aboutHeadline,
          aboutParagraphs: profileForm.aboutText
            .split(/\n\s*\n/)
            .map((p) => p.trim())
            .filter(Boolean),
        },
        social: {
          email: profileForm.email,
          phone: profileForm.phone,
          githubHandle: profileForm.githubHandle,
          githubUrl: profileForm.githubUrl,
          linkedinName: profileForm.linkedinName,
          linkedinUrl: profileForm.linkedinUrl,
          location: profileForm.location,
        },
      });
      setPortfolioData(updated);
      showToast('Profile & contact info saved!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save profile.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEducation = async () => {
    setBusy(true);
    try {
      const updated = await api.updatePortfolio({ education: eduList });
      setPortfolioData(updated);
      showToast('Education timeline updated!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save education.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveInterests = async () => {
    setBusy(true);
    try {
      const list = interestsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const updated = await api.updatePortfolio({ interests: list });
      setPortfolioData(updated);
      showToast('Interests & hobbies updated!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save interests.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('title', projForm.title);
      fd.append('tagline', projForm.tagline);
      fd.append('description', projForm.description);
      fd.append('category', projForm.category);
      fd.append('status', projForm.status);
      fd.append('repoUrl', projForm.repoUrl);
      fd.append('liveUrl', projForm.liveUrl);
      fd.append(
        'techStack',
        JSON.stringify(
          projForm.techStack
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        )
      );
      if (projImage) fd.append('image', projImage);
      const res = await api.createProject(fd);
      setPortfolioData(res.portfolio);
      setProjForm({
        title: '',
        tagline: '',
        description: '',
        category: 'Web App',
        status: 'Completed',
        techStack: '',
        repoUrl: '',
        liveUrl: '',
      });
      setProjImage(null);
      showToast('Project published to portfolio!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to add project.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!window.confirm('Remove this project?')) return;
    try {
      const res = await api.deleteProject(id);
      setPortfolioData(res.portfolio);
      showToast('Project removed.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete project.', 'error');
    }
  };

  const handleChangeCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.changeCredentials(credForm);
      await refreshAuth();
      setCredForm({ currentPassword: '', newUsername: '', newPassword: '' });
      showToast(`Owner credentials updated (@${res.username}).`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update credentials.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'resume', label: 'Resume PDF', icon: FileText },
    { id: 'profile', label: 'Profile & Photo', icon: User },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'skills', label: 'Interests', icon: Sparkles },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
    { id: 'inbox', label: 'Inbox', icon: Mail },
    { id: 'security', label: 'Security', icon: KeyRound },
  ];

  const inputClass =
    'w-full rounded-xl bg-slate-950/75 border border-slate-700/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400';

  return (
    <div className="min-h-screen bg-[#050816] text-slate-100 pt-24 pb-20 cyber-grid spotlight-bg">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Studio Header */}
        <div className="glass-panel-strong gradient-border rounded-3xl p-6 mb-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={portfolio.profile.photoUrl}
              alt={portfolio.profile.fullName}
              className="h-14 w-14 rounded-2xl object-cover object-top ring-2 ring-emerald-400/60"
            />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" /> Owner ID Authenticated · @{auth.username}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                SRINAVIN Owner Studio
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/certificates"
              className="rounded-xl glass-panel border border-cyan-400/30 px-4 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/10"
            >
              View Certificates
            </Link>
            <Link
              to="/resume"
              className="rounded-xl glass-panel border border-purple-400/30 px-4 py-2 text-xs font-medium text-purple-200 hover:bg-purple-500/10"
            >
              View Resume
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20 flex items-center gap-1.5"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3">
            <div className="glass-panel rounded-3xl p-2.5 flex lg:flex-col gap-1 overflow-x-auto">
              {tabs.map(({ id, label, icon: Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    className={`flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-all ${
                      active
                        ? 'bg-gradient-to-r from-blue-600/80 to-purple-600/80 text-white shadow-glow'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Active Panel */}
          <main className="lg:col-span-9 space-y-6">
            {/* ========== CERTIFICATES TAB ========== */}
            {tab === 'certificates' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleSaveCertificate}
                  className="glass-panel-strong rounded-3xl p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-white">
                      {certEditingId ? 'Edit Certificate' : 'Upload New Certificate'}
                    </h2>
                    {certEditingId && (
                      <button
                        type="button"
                        onClick={resetCertForm}
                        className="text-xs text-slate-400 hover:text-white"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <input
                      className={inputClass}
                      required
                      placeholder="Certificate Title *"
                      value={certForm.title}
                      onChange={(e) => setCertForm((p) => ({ ...p, title: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      required
                      placeholder="Issuing Organization *"
                      value={certForm.issuer}
                      onChange={(e) => setCertForm((p) => ({ ...p, issuer: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="Subtitle (e.g. Certificate of Completion)"
                      value={certForm.subtitle}
                      onChange={(e) => setCertForm((p) => ({ ...p, subtitle: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="Category (Cybersecurity, AI, Web Dev...)"
                      value={certForm.category}
                      onChange={(e) => setCertForm((p) => ({ ...p, category: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      type="date"
                      value={certForm.issueDate}
                      onChange={(e) => setCertForm((p) => ({ ...p, issueDate: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="Duration (e.g. 10 Hours / 6 Months)"
                      value={certForm.duration}
                      onChange={(e) => setCertForm((p) => ({ ...p, duration: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="Credential / Validation ID"
                      value={certForm.credentialId}
                      onChange={(e) => setCertForm((p) => ({ ...p, credentialId: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="Grade / Result (e.g. Grade A 87.4%)"
                      value={certForm.grade}
                      onChange={(e) => setCertForm((p) => ({ ...p, grade: e.target.value }))}
                    />
                  </div>

                  <textarea
                    className={inputClass}
                    rows={2}
                    placeholder="Description of what you learned..."
                    value={certForm.description}
                    onChange={(e) => setCertForm((p) => ({ ...p, description: e.target.value }))}
                  />
                  <input
                    className={inputClass}
                    placeholder="Skills (comma-separated, e.g. Python, SQL, Networking)"
                    value={certForm.skills}
                    onChange={(e) => setCertForm((p) => ({ ...p, skills: e.target.value }))}
                  />
                  <textarea
                    className={inputClass}
                    rows={2}
                    placeholder="Highlights (one per line)"
                    value={certForm.highlights}
                    onChange={(e) => setCertForm((p) => ({ ...p, highlights: e.target.value }))}
                  />

                  <label className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-cyan-400/40 bg-cyan-500/5 px-4 py-5 cursor-pointer hover:bg-cyan-500/10 transition-colors">
                    <Upload className="h-5 w-5 text-cyan-300" />
                    <span className="text-sm text-cyan-100">
                      {certFile
                        ? `Selected: ${certFile.name}`
                        : certEditingId
                        ? 'Optionally replace Certificate file (PDF, JPG, PNG, WebP)'
                        : 'Select Certificate file (PDF, JPG, PNG, WebP) *'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      className="hidden"
                      onChange={(e) => setCertFile(e.target.files?.[0] || null)}
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-2.5 text-sm font-semibold text-white shadow-glow hover:brightness-110 disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" />
                    {busy ? 'Saving...' : certEditingId ? 'Save Changes' : 'Publish Certificate'}
                  </button>
                </form>

                {/* Existing Certificates List */}
                <div className="space-y-3">
                  {portfolio.certificates.map((c) => (
                    <div
                      key={c.id}
                      className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4"
                    >
                      <div className="h-16 w-24 rounded-xl overflow-hidden bg-white shrink-0">
                        {c.fileType === 'pdf' ? (
                          <PdfThumbnail url={c.fileUrl} alt={c.title} className="h-full w-full" />
                        ) : (
                          <img src={c.fileUrl} alt={c.title} className="h-full w-full object-contain" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-display font-bold text-white truncate">{c.title}</h3>
                        <p className="text-xs text-blue-300 truncate">{c.issuer}</p>
                        <p className="font-mono text-[10px] text-slate-400 mt-0.5">
                          {c.category} · {c.issueDate}
                        </p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => loadCertForEdit(c)}
                          className="rounded-lg border border-cyan-400/35 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/20"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCertificate(c.id)}
                          className="rounded-lg border border-rose-500/35 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                          aria-label="Delete certificate"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ========== RESUME TAB ========== */}
            {tab === 'resume' && (
              <form
                onSubmit={handleSaveResume}
                className="glass-panel-strong rounded-3xl p-6 space-y-5"
              >
                <h2 className="font-display text-xl font-bold text-white">
                  Manage Resume PDF &amp; Summary
                </h2>
                <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                      Current Resume File
                    </p>
                    <p className="text-sm font-medium text-cyan-200 mt-0.5">
                      {portfolio.resume.pdfUrl
                        ? portfolio.resume.originalFilename || 'Custom Resume PDF Active'
                        : 'No PDF uploaded yet (Interactive Auto-Generated CV is active)'}
                    </p>
                  </div>
                  {portfolio.resume.pdfUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveResumePdf}
                      className="rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/15"
                    >
                      Remove PDF
                    </button>
                  )}
                </div>

                <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-purple-400/45 bg-purple-500/5 px-4 py-8 cursor-pointer hover:bg-purple-500/10 transition-colors">
                  <Upload className="h-7 w-7 text-purple-300" />
                  <span className="text-sm text-purple-100 font-medium">
                    {resumeFile ? `Ready to upload: ${resumeFile.name}` : 'Click to Upload or Replace Resume PDF'}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">PDF only · up to 20MB</span>
                  <input
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <input
                    className={inputClass}
                    placeholder="Resume Headline"
                    value={resumeMeta.headline}
                    onChange={(e) => setResumeMeta((p) => ({ ...p, headline: e.target.value }))}
                  />
                  <input
                    className={inputClass}
                    placeholder="Version Label (e.g. Dec 2026 Edition)"
                    value={resumeMeta.versionLabel}
                    onChange={(e) => setResumeMeta((p) => ({ ...p, versionLabel: e.target.value }))}
                  />
                </div>
                <textarea
                  className={inputClass}
                  rows={4}
                  placeholder="Resume professional summary..."
                  value={resumeMeta.summary}
                  onChange={(e) => setResumeMeta((p) => ({ ...p, summary: e.target.value }))}
                />

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-2.5 text-sm font-semibold text-white shadow-glow hover:brightness-110 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {busy ? 'Uploading...' : 'Save & Publish Resume'}
                </button>
              </form>
            )}

            {/* ========== PROFILE & PHOTO TAB ========== */}
            {tab === 'profile' && (
              <div className="space-y-6">
                <div className="glass-panel-strong rounded-3xl p-6 flex flex-col sm:flex-row items-center gap-5">
                  <img
                    src={portfolio.profile.photoUrl}
                    alt="Profile"
                    className="h-24 w-24 rounded-2xl object-cover object-top ring-2 ring-cyan-400/50"
                  />
                  <div className="flex-1 space-y-2 text-center sm:text-left">
                    <h2 className="font-display text-lg font-bold text-white">Profile Photograph</h2>
                    <p className="text-xs text-slate-400">
                      Updates the Hero/About 3D card, Resume header, and the Owner Avatar in the top-right corner.
                    </p>
                    <div className="flex flex-wrap justify-center sm:justify-start gap-2 pt-1">
                      <label className="cursor-pointer rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-4 py-2 text-xs text-cyan-200 hover:bg-cyan-500/20 inline-flex items-center gap-1.5">
                        <Camera className="h-4 w-4" />
                        {photoFile ? photoFile.name : 'Choose New Photo'}
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp"
                          className="hidden"
                          onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                        />
                      </label>
                      {photoFile && (
                        <button
                          type="button"
                          onClick={handleUploadPhoto}
                          disabled={busy}
                          className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-[#050816]"
                        >
                          Upload Photo
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <form
                  onSubmit={handleSaveProfile}
                  className="glass-panel-strong rounded-3xl p-6 space-y-4"
                >
                  <h2 className="font-display text-xl font-bold text-white">
                    Personal &amp; Contact Information
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <input
                      className={inputClass}
                      placeholder="Full Name"
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="Display Name"
                      value={profileForm.displayName}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, displayName: e.target.value }))
                      }
                    />
                    <input
                      className={inputClass}
                      placeholder="Role Title"
                      value={profileForm.roleTitle}
                      onChange={(e) => setProfileForm((p) => ({ ...p, roleTitle: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="Subtitle"
                      value={profileForm.subtitle}
                      onChange={(e) => setProfileForm((p) => ({ ...p, subtitle: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="College"
                      value={profileForm.college}
                      onChange={(e) => setProfileForm((p) => ({ ...p, college: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="Location"
                      value={profileForm.location}
                      onChange={(e) => setProfileForm((p) => ({ ...p, location: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="Email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="Phone"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="GitHub Handle"
                      value={profileForm.githubHandle}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, githubHandle: e.target.value }))
                      }
                    />
                    <input
                      className={inputClass}
                      placeholder="GitHub URL"
                      value={profileForm.githubUrl}
                      onChange={(e) => setProfileForm((p) => ({ ...p, githubUrl: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="LinkedIn Name"
                      value={profileForm.linkedinName}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, linkedinName: e.target.value }))
                      }
                    />
                    <input
                      className={inputClass}
                      placeholder="LinkedIn Profile URL"
                      value={profileForm.linkedinUrl}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, linkedinUrl: e.target.value }))
                      }
                    />
                  </div>
                  <textarea
                    className={inputClass}
                    rows={5}
                    placeholder="About Me paragraphs (blank line between paragraphs)"
                    value={profileForm.aboutText}
                    onChange={(e) => setProfileForm((p) => ({ ...p, aboutText: e.target.value }))}
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-2.5 text-sm font-semibold text-white"
                  >
                    <Save className="h-4 w-4" /> Save Profile
                  </button>
                </form>
              </div>
            )}

            {/* ========== EDUCATION TAB ========== */}
            {tab === 'education' && (
              <div className="glass-panel-strong rounded-3xl p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-white">Education Journey</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setEduList((prev) => [
                        ...prev,
                        {
                          id: `edu-${Date.now()}`,
                          stage: 'MILESTONE',
                          classes: '',
                          institution: '',
                          period: '',
                          description: '',
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/30 px-3 py-1.5 text-xs text-cyan-200"
                  >
                    <Plus className="h-4 w-4" /> Add Entry
                  </button>
                </div>

                {eduList.map((edu, idx) => (
                  <div
                    key={edu.id}
                    className="rounded-2xl bg-slate-900/60 border border-slate-800 p-4 space-y-3"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-[10px] text-cyan-300 uppercase">
                        Education {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEduList((prev) => prev.filter((e) => e.id !== edu.id))}
                        className="text-rose-300 hover:text-rose-200"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        className={inputClass}
                        placeholder="Classes / Degree"
                        value={edu.classes}
                        onChange={(e) =>
                          setEduList((prev) =>
                            prev.map((item) =>
                              item.id === edu.id
                                ? { ...item, classes: e.target.value, needsUpdate: false }
                                : item
                            )
                          )
                        }
                      />
                      <input
                        className={inputClass}
                        placeholder="Period / Year"
                        value={edu.period || ''}
                        onChange={(e) =>
                          setEduList((prev) =>
                            prev.map((item) =>
                              item.id === edu.id ? { ...item, period: e.target.value } : item
                            )
                          )
                        }
                      />
                    </div>
                    <input
                      className={inputClass}
                      placeholder="School / College Name"
                      value={edu.institution}
                      onChange={(e) =>
                        setEduList((prev) =>
                          prev.map((item) =>
                            item.id === edu.id
                              ? { ...item, institution: e.target.value, needsUpdate: false }
                              : item
                          )
                        )
                      }
                    />
                    <textarea
                      className={inputClass}
                      rows={2}
                      placeholder="Description"
                      value={edu.description}
                      onChange={(e) =>
                        setEduList((prev) =>
                          prev.map((item) =>
                            item.id === edu.id ? { ...item, description: e.target.value } : item
                          )
                        )
                      }
                    />
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleSaveEducation}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-2.5 text-sm font-semibold text-white"
                >
                  <Save className="h-4 w-4" /> Save Education Timeline
                </button>
              </div>
            )}

            {/* ========== INTERESTS / HOBBIES TAB ========== */}
            {tab === 'skills' && (
              <div className="glass-panel-strong rounded-3xl p-6 space-y-4">
                <h2 className="font-display text-xl font-bold text-white">
                  Interests &amp; Hobbies
                </h2>
                <p className="text-xs text-slate-400">
                  Comma-separated list displayed across the About Me section and your interactive Resume.
                </p>
                <textarea
                  className={inputClass}
                  rows={4}
                  value={interestsText}
                  onChange={(e) => setInterestsText(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleSaveInterests}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-2.5 text-sm font-semibold text-white"
                >
                  <Save className="h-4 w-4" /> Save Interests
                </button>
              </div>
            )}

            {/* ========== PROJECTS TAB ========== */}
            {tab === 'projects' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleAddProject}
                  className="glass-panel-strong rounded-3xl p-6 space-y-4"
                >
                  <h2 className="font-display text-xl font-bold text-white">Add Project</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <input
                      className={inputClass}
                      required
                      placeholder="Project Title *"
                      value={projForm.title}
                      onChange={(e) => setProjForm((p) => ({ ...p, title: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="Category (Web, Python, Game...)"
                      value={projForm.category}
                      onChange={(e) => setProjForm((p) => ({ ...p, category: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="GitHub Repo URL"
                      value={projForm.repoUrl}
                      onChange={(e) => setProjForm((p) => ({ ...p, repoUrl: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="Live Demo URL"
                      value={projForm.liveUrl}
                      onChange={(e) => setProjForm((p) => ({ ...p, liveUrl: e.target.value }))}
                    />
                  </div>
                  <input
                    className={inputClass}
                    placeholder="Tech Stack (comma-separated, e.g. React, Python, SQL)"
                    value={projForm.techStack}
                    onChange={(e) => setProjForm((p) => ({ ...p, techStack: e.target.value }))}
                  />
                  <textarea
                    className={inputClass}
                    rows={3}
                    placeholder="Project description..."
                    value={projForm.description}
                    onChange={(e) => setProjForm((p) => ({ ...p, description: e.target.value }))}
                  />
                  <label className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-4 py-2 text-xs text-cyan-200 cursor-pointer">
                    <Upload className="h-4 w-4" />
                    {projImage ? projImage.name : 'Optional Cover Screenshot'}
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      className="hidden"
                      onChange={(e) => setProjImage(e.target.files?.[0] || null)}
                    />
                  </label>
                  <div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-2.5 text-sm font-semibold text-white"
                    >
                      <Plus className="h-4 w-4" /> Publish Project
                    </button>
                  </div>
                </form>

                <div className="space-y-3">
                  {portfolio.projects.map((p: ProjectItem) => (
                    <div key={p.id} className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-4">
                      <div>
                        <h3 className="font-display font-bold text-white">{p.title}</h3>
                        <p className="text-xs text-slate-400">{p.category} · {p.techStack.join(', ')}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(p.id)}
                        className="rounded-lg border border-rose-500/35 bg-rose-500/10 p-2 text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ========== INBOX TAB ========== */}
            {tab === 'inbox' && (
              <div className="glass-panel-strong rounded-3xl p-6 space-y-4">
                <h2 className="font-display text-xl font-bold text-white">
                  Contact Messages Inbox ({messages.length})
                </h2>
                {messages.length === 0 ? (
                  <p className="text-sm text-slate-400">No messages received yet.</p>
                ) : (
                  <div className="space-y-3">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`rounded-2xl p-4 border ${
                          m.read
                            ? 'bg-slate-900/45 border-slate-800'
                            : 'bg-blue-950/35 border-cyan-400/35'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <div>
                            <span className="font-semibold text-white text-sm">{m.name}</span>
                            <span className="text-xs text-cyan-300 font-mono ml-2">{m.email}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                await api.markMessageRead(m.id, !m.read);
                                setMessages((prev) =>
                                  prev.map((x) => (x.id === m.id ? { ...x, read: !x.read } : x))
                                );
                              }}
                              className="rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] text-slate-200 inline-flex items-center gap-1"
                            >
                              <Check className="h-3 w-3" /> {m.read ? 'Unread' : 'Mark Read'}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await api.deleteMessage(m.id);
                                setMessages((prev) => prev.filter((x) => x.id !== m.id));
                              }}
                              className="rounded-lg bg-rose-500/15 p-1.5 text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs font-medium text-purple-300 mb-1">{m.subject}</p>
                        <p className="text-sm text-slate-300 whitespace-pre-wrap">{m.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ========== SECURITY TAB ========== */}
            {tab === 'security' && (
              <form
                onSubmit={handleChangeCredentials}
                className="glass-panel-strong rounded-3xl p-6 space-y-4 max-w-lg"
              >
                <h2 className="font-display text-xl font-bold text-white">
                  Owner ID Security Credentials
                </h2>
                <p className="text-xs text-slate-400">
                  Update your Owner username or choose a stronger password anytime. Passwords are stored salted &amp; scrypt-hashed on the server.
                </p>
                <input
                  type="password"
                  required
                  className={inputClass}
                  placeholder="Current Password *"
                  value={credForm.currentPassword}
                  onChange={(e) => setCredForm((p) => ({ ...p, currentPassword: e.target.value }))}
                />
                <input
                  type="text"
                  className={inputClass}
                  placeholder={`New Username (current: ${auth.username})`}
                  value={credForm.newUsername}
                  onChange={(e) => setCredForm((p) => ({ ...p, newUsername: e.target.value }))}
                />
                <input
                  type="password"
                  className={inputClass}
                  placeholder="New Password (min 6 characters)"
                  value={credForm.newPassword}
                  onChange={(e) => setCredForm((p) => ({ ...p, newPassword: e.target.value }))}
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-2.5 text-sm font-semibold text-[#050816]"
                >
                  <KeyRound className="h-4 w-4" /> Update Credentials
                </button>
              </form>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
