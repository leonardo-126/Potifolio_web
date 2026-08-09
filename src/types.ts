/** Espelha os resources da API (`Potifolio_api/app/Http/Resources`). */

export type Social = {
  label: string;
  url: string;
};

export type Profile = {
  name: string;
  headline: string;
  bio: string;
  email: string;
  location: string | null;
  available: boolean;
  availability_note: string | null;
  resume_url: string | null;
  socials: Social[];
};

export type SkillCategory =
  | "backend"
  | "frontend"
  | "database"
  | "devops"
  | "tooling";

export type Skill = {
  id: number;
  name: string;
  slug: string;
  category: SkillCategory;
  category_label: string;
  level: number;
};

export type Project = {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description: string | null;
  cover_url: string | null;
  repository_url: string | null;
  live_url: string | null;
  year: number | null;
  featured: boolean;
  skills: Skill[];
};

export type Experience = {
  id: number;
  role: string;
  company: string;
  company_url: string | null;
  location: string | null;
  description: string | null;
  started_at: string;
  ended_at: string | null;
  current: boolean;
  highlights: string[];
};

export type ContactInput = {
  name: string;
  email: string;
  subject?: string;
  message: string;
};
