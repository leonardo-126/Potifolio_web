import { Link } from "react-router";
import { api } from "../lib/api.ts";
import { useApi } from "../hooks/useApi.ts";
import { Cover } from "./Cover.tsx";
import { Section } from "./Section.tsx";
import { Empty, ErrorNote, Loading } from "./State.tsx";

export function Projects() {
  const { data: projects, error, loading } = useApi(api.getProjects);

  return (
    <Section id="projetos" title="Projetos">
      {loading && <Loading />}
      {error && <ErrorNote message={error} />}
      {projects?.length === 0 && <Empty message="Nenhum projeto publicado." />}

      {projects && projects.length > 0 && (
        <ul className="cards">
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
                    <li key={skill.id} className="tag">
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
      )}
    </Section>
  );
}
