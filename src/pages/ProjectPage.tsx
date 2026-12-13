import { useCallback, useEffect } from "react";
import { Link, useLocation, useParams } from "react-router";
import { Cover } from "../components/Cover.tsx";
import { SiteNav } from "../components/SiteNav.tsx";
import { ErrorNote, Loading } from "../components/State.tsx";
import { useApi } from "../hooks/useApi.ts";
import { api } from "../lib/api.ts";
import type { NavState } from "../lib/nav.ts";

export function ProjectPage() {
  const { slug = "" } = useParams();

  // O `key` remonta a página ao trocar de projeto: sem ele, o anterior ficaria
  // na tela enquanto o novo carrega.
  return <ProjectDetail key={slug} slug={slug} />;
}

function ProjectDetail({ slug }: { slug: string }) {
  const load = useCallback(() => api.getProject(slug), [slug]);
  const { data: project, error, status, loading } = useApi(load);

  // Quem veio da lista filtrada (`?tech=react`) volta para ela.
  const lista = (useLocation().state as NavState | null)?.lista ?? "";

  // Quem chega de um card vem com a rolagem lá no meio do portfólio.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    if (!project) return;

    const previous = document.title;
    document.title = `${project.title} · ${previous}`;

    return () => {
      document.title = previous;
    };
  }, [project]);

  return (
    <>
      <SiteNav />

      <div className="page">
        <Link className="project-back" to={`/${lista}#projetos`}>
          ← Todos os projetos
        </Link>

        {loading && <Loading label="Carregando projeto…" />}

        {/* A API responde 404 tanto para slug inexistente quanto para rascunho. */}
        {status === 404 && (
          <div className="project-missing">
            <h1>Projeto não encontrado</h1>
            <p>Ele pode ter mudado de endereço ou ainda não foi publicado.</p>
          </div>
        )}
        {error && status !== 404 && <ErrorNote message={error} />}

        {project && (
          <article className="project">
            <header className="project-head">
              {project.year && <span className="period">{project.year}</span>}
              <h1>{project.title}</h1>
              <p className="project-summary">{project.summary}</p>

              {(project.live_url || project.repository_url) && (
                <nav className="links" aria-label="Links do projeto">
                  {project.live_url && (
                    <a
                      className="primary"
                      href={project.live_url}
                      target="_blank"
                      rel="noreferrer"
                    >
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
                </nav>
              )}
            </header>

            {project.cover_url && (
              <Cover src={project.cover_url} className="project-cover" />
            )}

            {project.description && (
              <div className="project-description">
                {/* Texto puro vindo do painel: linha em branco separa parágrafos. */}
                {project.description.split(/\n\s*\n/).map((paragraph, index) => (
                  <p key={index}>{paragraph.trim()}</p>
                ))}
              </div>
            )}

            {project.skills.length > 0 && (
              <section aria-labelledby="stack-title">
                <h2 id="stack-title" className="section-title">
                  Tecnologias
                </h2>
                <ul className="tags">
                  {project.skills.map((skill) => (
                    <li key={skill.id} className="tag">
                      {skill.name}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </article>
        )}
      </div>
    </>
  );
}
