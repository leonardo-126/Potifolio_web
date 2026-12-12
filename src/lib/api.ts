import type {
  AdminProject,
  AdminSkill,
  ContactInput,
  ContactMessage,
  Experience,
  ExperienceInput,
  LoginInput,
  LoginResponse,
  Profile,
  ProfileInput,
  Project,
  ProjectInput,
  Skill,
  SkillInput,
  User,
} from "../types.ts";

const BASE_URL = (
  import.meta.env.VITE_API_URL ?? "http://localhost:8000/api"
).replace(/\/$/, "");

const TOKEN_KEY = "portifolio.token";

/**
 * O token do Sanctum vai no `Authorization`, e não num cookie — a API roda em
 * outra origem, e assim não é preciso CSRF nem credenciais no CORS.
 */
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Erro de resposta da API, já com os erros de validação quando existirem. */
export class ApiError extends Error {
  status: number;
  errors: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    errors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

/**
 * Disparado quando a API responde 401 numa rota autenticada: o token expirou
 * ou foi revogado. O AuthProvider escuta para derrubar a sessão.
 */
export const UNAUTHORIZED_EVENT = "portifolio:unauthorized";

async function request<T>(
  path: string,
  init: RequestInit = {},
  auth = false,
): Promise<T> {
  const token = auth ? tokenStore.get() : null;
  let response: Response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiError("Não foi possível falar com a API.", 0);
  }

  // 204 (delete) não tem corpo.
  const body: unknown =
    response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && auth) {
      tokenStore.clear();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }

    const payload = (body ?? {}) as {
      message?: string;
      errors?: Record<string, string[]>;
    };

    throw new ApiError(
      payload.message ?? `Erro ${response.status}.`,
      response.status,
      payload.errors ?? {},
    );
  }

  return body as T;
}

/** Coleções e recursos vêm embrulhados em `data` pelos JsonResource. */
async function get<T>(path: string): Promise<T> {
  const { data } = await request<{ data: T }>(path);

  return data;
}

async function authed<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { data } = await request<{ data: T }>(path, init, true);

  return data;
}

function write(method: string, body?: unknown): RequestInit {
  return { method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) };
}

export const api = {
  /* ---- Site público ---- */
  getProfile: () => get<Profile>("/profile"),
  getSkills: () => get<Skill[]>("/skills"),
  getProjects: () => get<Project[]>("/projects"),
  getProject: (slug: string) =>
    get<Project>(`/projects/${encodeURIComponent(slug)}`),
  getExperiences: () => get<Experience[]>("/experiences"),
  sendContact: (input: ContactInput) =>
    request<{ message: string }>("/contact", write("POST", input)),

  /* ---- Autenticação ---- */
  login: (input: LoginInput) =>
    request<LoginResponse>("/login", write("POST", input)),
  logout: () => request<{ message: string }>("/logout", write("POST"), true),
  me: () => authed<User>("/me"),

  /* ---- Painel ---- */
  admin: {
    getProfile: () => authed<Profile>("/admin/profile"),
    saveProfile: (input: ProfileInput) =>
      authed<Profile>("/admin/profile", write("PUT", input)),

    getProjects: () => authed<AdminProject[]>("/admin/projects"),
    createProject: (input: ProjectInput) =>
      authed<AdminProject>("/admin/projects", write("POST", input)),
    updateProject: (id: number, input: ProjectInput) =>
      authed<AdminProject>(`/admin/projects/${id}`, write("PUT", input)),
    deleteProject: (id: number) =>
      request<null>(`/admin/projects/${id}`, write("DELETE"), true),

    getSkills: () => authed<AdminSkill[]>("/admin/skills"),
    createSkill: (input: SkillInput) =>
      authed<AdminSkill>("/admin/skills", write("POST", input)),
    updateSkill: (id: number, input: SkillInput) =>
      authed<AdminSkill>(`/admin/skills/${id}`, write("PUT", input)),
    deleteSkill: (id: number) =>
      request<null>(`/admin/skills/${id}`, write("DELETE"), true),

    getExperiences: () => authed<Experience[]>("/admin/experiences"),
    createExperience: (input: ExperienceInput) =>
      authed<Experience>("/admin/experiences", write("POST", input)),
    updateExperience: (id: number, input: ExperienceInput) =>
      authed<Experience>(`/admin/experiences/${id}`, write("PUT", input)),
    deleteExperience: (id: number) =>
      request<null>(`/admin/experiences/${id}`, write("DELETE"), true),

    getMessages: () => authed<ContactMessage[]>("/admin/contact-messages"),
    readMessage: (id: number) =>
      authed<ContactMessage>(`/admin/contact-messages/${id}`),
    deleteMessage: (id: number) =>
      request<null>(`/admin/contact-messages/${id}`, write("DELETE"), true),
  },
};

/** Texto exibível para um erro de requisição, com um padrão de reserva. */
export function mensagemDoErro(
  error: unknown,
  fallback = "Algo deu errado.",
): string {
  return error instanceof ApiError ? error.message : fallback;
}
