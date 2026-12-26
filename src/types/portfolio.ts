export interface ProfileData {
  fullName: string;
  displayName: string;
  roleTitle: string;
  subtitle: string;
  typedRoles: string[];
  aboutHeadline: string;
  aboutParagraphs: string[];
  educationSummary: string;
  yearLabel: string;
  college: string;
  location: string;
  photoUrl: string;
  availabilityLabel: string;
}

export interface SocialData {
  email: string;
  phone: string;
  githubHandle: string;
  githubUrl: string;
  linkedinName: string;
  linkedinUrl: string;
  location: string;
}

export interface EducationItem {
  id: string;
  stage: string;
  classes: string;
  institution: string;
  location?: string;
  period?: string;
  description: string;
  current?: boolean;
  needsUpdate?: boolean;
}

export interface SkillGroup {
  id: string;
  category: string;
  accent: 'blue' | 'purple' | 'cyan';
  items: {
    name: string;
    focus: string;
    level: string;
  }[];
}

export interface MarksRow {
  paper: string;
  code: string;
  subject: string;
  max: number;
  obtained: number;
  result: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  subtitle: string;
  issuer: string;
  platform: string;
  category: string;
  issueDate: string;
  duration: string;
  credentialId: string;
  validationCode: string;
  grade: string;
  description: string;
  skills: string[];
  highlights: string[];
  marksBreakdown?: {
    totalMax: number;
    totalObtained: number;
    percentage: string;
    grade: string;
    centre: string;
    examSession: string;
    rows: MarksRow[];
  } | null;
  featured: boolean;
  fileUrl: string;
  fileType: 'pdf' | 'image';
  originalFilename?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  status: string;
  techStack: string[];
  repoUrl: string;
  liveUrl: string;
  imageUrl: string;
  featured: boolean;
  createdAt?: string;
}

export interface ResumeData {
  headline: string;
  summary: string;
  versionLabel: string;
  pdfUrl: string;
  originalFilename: string;
  fileSize: number;
  updatedAt: string;
}

export interface CareerGoalItem {
  id: string;
  phase: string;
  title: string;
  description: string;
  focusAreas: string[];
}

export interface PortfolioData {
  profile: ProfileData;
  social: SocialData;
  education: EducationItem[];
  skills: SkillGroup[];
  interests: string[];
  projects: ProjectItem[];
  certificates: CertificateItem[];
  resume: ResumeData;
  careerGoals: CareerGoalItem[];
  updatedAt?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface AuthState {
  authenticated: boolean;
  username?: string;
  displayName?: string;
}
