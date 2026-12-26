import { Link, useNavigate, useSearchParams } from "react-router";
import { api } from "../lib/api.ts";
import type { NavState } from "../lib/nav.ts";
import { useApi } from "../hooks/useApi.ts";
import type { Project } from "../types.ts";
import { useReveal } from "../hooks/useReveal.ts";
import { Cover } from "./Cover.tsx";
import { Section } from "./Section.tsx";
import { CardsSkeleton, Empty, ErrorNote } from "./State.tsx";

type Tech = { slug: string; name: string; count: number };

/** Tecnologias presentes nos projetos, da mais usada para a menos usada. */
function techsOf(projects: Project[]): Tech[] {
  const techs = new Map<string, Tech>();

  for (const project of projects) {
    for (const skill of project.skills) {
      const tech = techs.get(skill.slug) ?? {
        slug: skill.slug,
        name: skill.name,
        count: 0,
      };

      tech.count += 1;
      techs.set(skill.slug, tech);
    }
  }

  return [...techs.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name, "pt-BR"),
  );
}

export function Projects() {
  const { data: projects, error, loading } = useApi(api.getProjects);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const selected = params.get("tech");

  /**
   * O filtro mora na URL (`/?tech=react#projetos`): o link pode ser
   * compartilhado e abre já filtrado, rolando até aqui.
   */
  function select(slug: string | null) {
    const next = new URLSearchParams(params);

    if (slug) next.set("tech", slug);
    else next.delete("tech");

    const search = next.toString();
    const state: NavState = { semRolar: true };

    navigate(
      { search: search ? `?${search}` : "", hash: "#projetos" },
      { replace: true, state },
    );
  }

  const techs = projects ? techsOf(projects) : [];
  const selectedName = techs.find((tech) => tech.slug === selected)?.name;
  const visible =
    projects && selected
      ? projects.filter((project) =>
          project.skills.some((skill) => skill.slug === selected),
        )
      : projects;

  // Levado para a página do projeto, cujo "voltar" retorna à lista filtrada.
  const lista: NavState = { lista: selected ? `?${params}` : "" };

  return (
    <Section id="projetos" title="Projetos">
      {loading && <CardsSkeleton />}
      {error && <ErrorNote message={error} />}
      {projects?.length === 0 && <Empty message="Nenhum projeto publicado." />}

      {projects && visible && projects.length > 0 && (
        <>
          {techs.length > 1 && (
            <div
              className="filters"
              role="group"
              aria-label="Filtrar projetos por tecnologia"
            >
              <button
                type="button"
                className="filter"
                aria-pressed={!selected}
                onClick={() => select(null)}
              >
                Todos <span className="filter-count">{projects.length}</span>
              </button>

              {techs.map((tech) => (
                <button
                  key={tech.slug}
                  type="button"
                  className="filter"
                  aria-pressed={selected === tech.slug}
                  onClick={() => select(tech.slug)}
                >
                  {tech.name}{" "}
                  <span className="filter-count">{tech.count}</span>
                </button>
              ))}
            </div>
          )}

          {/* Anuncia o resultado do filtro para leitores de tela. */}
          <p className="sr-only" role="status">
            {selected &&
              `${visible.length} de ${projects.length} projetos com ${selectedName ?? "essa tecnologia"}.`}
          </p>

          {visible.length === 0 ? (
            <p className="state">
              Nenhum projeto publicado com essa tecnologia.{" "}
              <button
                type="button"
                className="link-button"
                onClick={() => select(null)}
              >
                Ver todos
              </button>
            </p>
          ) : (
            <CardList projects={visible} lista={lista} selected={selected} />
          )}
        </>
      )}
    </Section>
  );
}

function CardList({
  projects,
  lista,
  selected,
}: {
  projects: Project[];
  lista: NavState;
  selected: string | null;
}) {
  const ref = useReveal<HTMLUListElement>(1);

  return (
    <ul ref={ref} className="cards reveal-stagger">
      {projects.map((project) => (
                <li key={project.id} className="card">
                  {project.cover_url && (
                    <Cover src={project.cover_url} className="card-cover" />
                  )}

                  <div className="card-head">
                    <h3>
                      {/* Cobre o card inteiro via ::after; os links externos ficam por cima. */}
                      <Link
                        className="card-link"
                        to={`/projetos/${encodeURIComponent(project.slug)}`}
                        state={lista}
                      >
                        {project.title}
                      </Link>
                    </h3>
                    {project.year && <span className="year">{project.year}</span>}
                  </div>

                  <p>{project.summary}</p>

                  {project.skills.length > 0 && (
                    <ul className="tags">
                      {project.skills.map((skill) => (
                        <li
                          key={skill.id}
                          className={
                            skill.slug === selected ? "tag tag-match" : "tag"
                          }
                        >
                          {skill.name}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="card-links">
                    {project.live_url && (
                      <a href={project.live_url} target="_blank" rel="noreferrer">
                        Ver online
                      </a>
                    )}
                    {project.repository_url && (
                      <a
                        href={project.repository_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Código
                      </a>
                    )}
                  </div>
                </li>
      ))}
    </ul>
  );
}
