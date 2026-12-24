import { api } from "../lib/api.ts";
import { useApi } from "../hooks/useApi.ts";
import { useReveal } from "../hooks/useReveal.ts";
import type { Skill } from "../types.ts";
import { Section } from "./Section.tsx";
import { Empty, ErrorNote, Loading } from "./State.tsx";

/** Mantém a ordem que a API devolveu, agrupando por categoria. */
function groupByCategory(skills: Skill[]): [string, Skill[]][] {
  const groups = new Map<string, Skill[]>();

  for (const skill of skills) {
    const group = groups.get(skill.category_label) ?? [];

    group.push(skill);
    groups.set(skill.category_label, group);
  }

  return [...groups];
}

export function Skills() {
  const { data: skills, error, loading } = useApi(api.getSkills);

  return (
    <Section id="skills" title="Tecnologias">
      {loading && <Loading />}
      {error && <ErrorNote message={error} />}
      {skills?.length === 0 && <Empty message="Nenhuma skill cadastrada." />}

      {skills && skills.length > 0 && (
        <SkillGroups skills={skills} />
      )}
    </Section>
  );
}

function SkillGroups({ skills }: { skills: Skill[] }) {
  const ref = useReveal<HTMLDivElement>(1);

  return (
    <div ref={ref} className="skill-groups reveal-stagger">
      {groupByCategory(skills).map(([label, group]) => (
            <div key={label} className="skill-group">
              <h3>{label}</h3>
              <ul className="tags">
                {group.map((skill) => (
                  <li key={skill.id} className="tag">
                    {skill.name}
                    {skill.level > 0 && (
                      <span
                        className="skill-bar"
                        role="meter"
                        aria-label={`Nível ${skill.level} de 5`}
                        aria-valuenow={skill.level}
                        aria-valuemin={1}
                        aria-valuemax={5}
                      >
                        <span
                          className="skill-bar-fill"
                          style={{ width: `${(skill.level / 5) * 100}%` }}
                        />
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
      ))}
    </div>
  );
}
