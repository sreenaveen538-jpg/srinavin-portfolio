import type { AuthState, ContactMessage, PortfolioData } from '../types/portfolio';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...options,
  });

  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) msg = data.error;
    } catch {
      // ignore json parse error
    }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getPortfolio: () => request<PortfolioData>('/api/portfolio'),

  getAuthMe: () => request<AuthState>('/api/auth/me'),

  login: (username: string, password: string) =>
    request<AuthState>('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    }),

  logout: () =>
    request<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
    }),

  submitContact: (payload: { name: string; email: string; subject: string; message: string }) =>
    request<{ ok: boolean; id: string }>('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  updatePortfolio: (patch: Partial<PortfolioData>) =>
    request<PortfolioData>('/api/admin/portfolio', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }),

  uploadProfilePhoto: (file: File) => {
    const fd = new FormData();
    fd.append('photo', file);
    return request<{ ok: boolean; photoUrl: string; portfolio: PortfolioData }>(
      '/api/admin/profile-photo',
      { method: 'POST', body: fd }
    );
  },

  createCertificate: (formData: FormData) =>
    request<{ ok: boolean; portfolio: PortfolioData }>('/api/admin/certificates', {
      method: 'POST',
      body: formData,
    }),

  updateCertificate: (id: string, formData: FormData) =>
    request<{ ok: boolean; portfolio: PortfolioData }>(`/api/admin/certificates/${id}`, {
      method: 'PUT',
      body: formData,
    }),

  deleteCertificate: (id: string) =>
    request<{ ok: boolean; portfolio: PortfolioData }>(`/api/admin/certificates/${id}`, {
      method: 'DELETE',
    }),

  uploadResume: (formData: FormData) =>
    request<{ ok: boolean; portfolio: PortfolioData }>('/api/admin/resume', {
      method: 'POST',
      body: formData,
    }),

  deleteResumeFile: () =>
    request<{ ok: boolean; portfolio: PortfolioData }>('/api/admin/resume/file', {
      method: 'DELETE',
    }),

  createProject: (formData: FormData) =>
    request<{ ok: boolean; portfolio: PortfolioData }>('/api/admin/projects', {
      method: 'POST',
      body: formData,
    }),

  updateProject: (id: string, formData: FormData) =>
    request<{ ok: boolean; portfolio: PortfolioData }>(`/api/admin/projects/${id}`, {
      method: 'PUT',
      body: formData,
    }),

  deleteProject: (id: string) =>
    request<{ ok: boolean; portfolio: PortfolioData }>(`/api/admin/projects/${id}`, {
      method: 'DELETE',
    }),

  getMessages: () => request<ContactMessage[]>('/api/admin/messages'),

  markMessageRead: (id: string, read: boolean) =>
    request<{ ok: boolean }>(`/api/admin/messages/${id}/read`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ read }),
    }),

  deleteMessage: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/messages/${id}`, {
      method: 'DELETE',
    }),

  changeCredentials: (payload: {
    currentPassword: string;
    newUsername?: string;
    newPassword?: string;
  }) =>
    request<{ ok: boolean; username: string }>('/api/admin/change-credentials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
};
