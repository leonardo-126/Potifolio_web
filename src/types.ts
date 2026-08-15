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

/* ------------------------------------------------------------------ */
/* Painel                                                              */
/* ------------------------------------------------------------------ */

export type User = {
  id: number;
  name: string;
  email: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type LoginResponse = {
  token: string;
  user: User;
};

/** O painel enxerga campos que a API pública não expõe. */
export type AdminSkill = Skill & {
  position: number;
};

export type AdminProject = Omit<Project, "skills"> & {
  published: boolean;
  position: number;
  skills: AdminSkill[];
  skill_ids: number[];
};

export type ContactMessage = {
  id: number;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  ip_address: string | null;
  read_at: string | null;
  created_at: string;
};

/** Corpos de escrita. O slug é opcional: a API deriva do título/nome. */
export type ProfileInput = Omit<Profile, "socials"> & {
  socials: Social[];
};

export type ProjectInput = {
  title: string;
  slug?: string;
  summary: string;
  description: string | null;
  cover_url: string | null;
  repository_url: string | null;
  live_url: string | null;
  year: number | null;
  featured: boolean;
  published: boolean;
  position: number;
  skills: number[];
};

export type SkillInput = {
  name: string;
  slug?: string;
  category: SkillCategory;
  level: number;
  position: number;
};

export type ExperienceInput = {
  role: string;
  company: string;
  company_url: string | null;
  location: string | null;
  description: string | null;
  started_at: string;
  ended_at: string | null;
  highlights: string[];
};
