import type {
  ContactInput,
  Experience,
  Profile,
  Project,
  Skill,
} from "../types.ts";

const BASE_URL = (
  import.meta.env.VITE_API_URL ?? "http://localhost:8000/api"
).replace(/\/$/, "");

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

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError("Não foi possível falar com a API.", 0);
  }

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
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

export const api = {
  getProfile: () => get<Profile>("/profile"),
  getSkills: () => get<Skill[]>("/skills"),
  getProjects: () => get<Project[]>("/projects"),
  getProject: (slug: string) => get<Project>(`/projects/${slug}`),
  getExperiences: () => get<Experience[]>("/experiences"),
  sendContact: (input: ContactInput) =>
    request<{ message: string }>("/contact", {
      method: "POST",
      body: JSON.stringify(input),
    }),
};
