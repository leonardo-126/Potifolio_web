import { api } from "../lib/api.ts";
import { useApi } from "../hooks/useApi.ts";
import { useCountUp } from "../hooks/useCountUp.ts";

type StatItemProps = {
  value: number;
  label: string;
  suffix?: string;
};

function StatItem({ value, label, suffix = "" }: StatItemProps) {
  const { value: displayed, ref } = useCountUp<HTMLDivElement>(value);

  return (
    <div className="stat" ref={ref}>
      <span className="stat-value">
        {displayed}
        {suffix}
      </span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function yearsOfExperience(startedAt: string): number {
  const start = new Date(startedAt);
  const now = new Date();
  return Math.max(1, now.getFullYear() - start.getFullYear());
}

export function Stats() {
  const { data: projects } = useApi(api.getProjects);
  const { data: skills } = useApi(api.getSkills);
  const { data: experiences } = useApi(api.getExperiences);

  if (!projects || !skills || !experiences) return null;
  if (projects.length === 0 && skills.length === 0 && experiences.length === 0)
    return null;

  const earliest = experiences.length > 0
    ? experiences.reduce((min, exp) =>
        exp.started_at < min ? exp.started_at : min,
      experiences[0].started_at)
    : null;

  const stats: StatItemProps[] = [];

  if (earliest) {
    stats.push({
      value: yearsOfExperience(earliest),
      label: "Anos de experiência",
      suffix: "+",
    });
  }

  if (projects.length > 0) {
    stats.push({ value: projects.length, label: "Projetos" });
  }

  if (skills.length > 0) {
    stats.push({ value: skills.length, label: "Tecnologias" });
  }

  if (stats.length === 0) return null;

  return (
    <section className="stats" aria-label="Números">
      {stats.map((stat) => (
        <StatItem key={stat.label} {...stat} />
      ))}
    </section>
  );
}
