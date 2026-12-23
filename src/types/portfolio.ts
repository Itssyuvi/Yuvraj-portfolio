export type SkillCategory =
  | 'Programming Languages'
  | 'AI & Machine Learning'
  | 'Generative AI'
  | 'Frontend Development'
  | 'Backend Development'
  | 'Developer Tools';

export type LegacySkillCategory =
  | 'Programming'
  | 'Machine Learning'
  | 'AI & Generative AI'
  | 'Frontend'
  | 'Backend & Tools';

export type SkillProficiency = 'Learned' | 'Practicing' | 'Exploring';

export type LearningStatus = 'Completed' | 'Studying';

export type MessageStatus = 'new' | 'read' | 'replied';

export interface ProfileConfig {
  name: string;
  title: string;
  position: string;
  statusLabel?: string;
  heroHeading: string;
  heroSubheading: string;
  intro: string;
  careerGoal?: string;
  aboutStory?: string;
  frontendHighlight?: string;
  email: string;
  githubUrl?: string;
  githubUsername?: string;
  linkedinUrl?: string;
  leetcodeUrl?: string;
  leetcodeUsername?: string;
  resumeUrl?: string;
  resumeFilename?: string;
  updatedAt?: unknown;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  shortSummary: string;
  problemStatement?: string;
  solution?: string;
  datasetInfo?: string;
  highlights: string[];
  technologies: string[];
  imageUrl?: string;
  githubUrl?: string;
  liveDemoUrl?: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory | LegacySkillCategory;
  proficiency: SkillProficiency;
  iconKey?: string;
  description?: string;
  published: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface LearningUpdate {
  id: string;
  topic: string;
  date: string; // YYYY-MM-DD
  description: string;
  category: string;
  status: LearningStatus;
  resourceUrl?: string;
  imageUrl?: string;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface JourneyMilestone {
  id: string;
  period: string;
  title: string;
  description: string;
  focus?: string;
  published: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution?: string;
  graduationYear?: string;
  description?: string;
  coursework: string[];
  achievements: string[];
  published: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer?: string;
  issueDate?: string;
  credentialUrl?: string;
  description?: string;
  published: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  notes?: string;
  createdAt?: unknown;
}

export interface GitHubPayload {
  profile: {
    login: string;
    name: string;
    avatarUrl: string;
    bio: string;
    htmlUrl: string;
    publicRepos: number;
    followers: number;
    following: number;
  };
  repos: {
    id: number;
    name: string;
    description: string;
    htmlUrl: string;
    language: string;
    stargazersCount: number;
    forksCount: number;
    updatedAt: string;
    fork: boolean;
  }[];
  languageBreakdown: { language: string; count: number }[];
  events: {
    id: string;
    type: string;
    repoName: string;
    createdAt: string;
    detail: string;
  }[];
  fetchedAt: string;
}

export interface PortfolioSnapshot {
  profile: ProfileConfig;
  projects: ProjectItem[];
  skills: SkillItem[];
  learningUpdates: LearningUpdate[];
  journey: JourneyMilestone[];
  education: EducationItem[];
  certifications: CertificationItem[];
}
