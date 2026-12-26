import { api } from "../lib/api.ts";
import { useApi } from "../hooks/useApi.ts";
import { useReveal } from "../hooks/useReveal.ts";
import type { Experience } from "../types.ts";
import { Section } from "./Section.tsx";
import { Empty, ErrorNote, TimelineSkeleton } from "./State.tsx";

const monthYear = new Intl.DateTimeFormat("pt-BR", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function period(experience: Experience): string {
  const start = monthYear.format(new Date(experience.started_at));
  const end = experience.ended_at
    ? monthYear.format(new Date(experience.ended_at))
    : "atual";

  return `${start} — ${end}`;
}

export function Experiences() {
  const { data: experiences, error, loading } = useApi(api.getExperiences);

  return (
    <Section id="experiencia" title="Experiência">
      {loading && <TimelineSkeleton />}
      {error && <ErrorNote message={error} />}
      {experiences?.length === 0 && (
        <Empty message="Nenhuma experiência cadastrada." />
      )}

      {experiences && experiences.length > 0 && (
        <Timeline experiences={experiences} />
      )}
    </Section>
  );
}

function Timeline({ experiences }: { experiences: Experience[] }) {
  const ref = useReveal<HTMLOListElement>(1);

  return (
    <ol ref={ref} className="timeline reveal-stagger">
      {experiences.map((experience) => (
            <li key={experience.id} className={`timeline-item${experience.current ? " timeline-current" : ""}`}>
              <span className="period">
                {period(experience)}
                {experience.current && <span className="badge-current">Atual</span>}
              </span>

              <h3>
                {experience.role}
                <span className="at"> · </span>
                {experience.company_url ? (
                  <a
                    href={experience.company_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {experience.company}
                  </a>
                ) : (
                  experience.company
                )}
              </h3>

              {experience.location && (
                <span className="location">{experience.location}</span>
              )}

              {experience.description && <p>{experience.description}</p>}

              {experience.highlights.length > 0 && (
                <ul className="highlights">
                  {experience.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              )}
            </li>
      ))}
    </ol>
  );
}
