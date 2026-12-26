export function Loading({ label = "Carregando…" }: { label?: string }) {
  return (
    <p className="state" role="status">
      {label}
    </p>
  );
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <p className="state state-error" role="alert">
      {message}
    </p>
  );
}

export function Empty({ message }: { message: string }) {
  return <p className="state">{message}</p>;
}

function SkeletonLine({ width = "100%" }: { width?: string }) {
  return <span className="skeleton" style={{ width }} />;
}

export function HeroSkeleton() {
  return (
    <div className="hero-skeleton" aria-hidden="true">
      <SkeletonLine width="11rem" />
      <SkeletonLine width="40%" />
      <span className="skeleton skeleton-title" />
      <SkeletonLine width="90%" />
      <SkeletonLine width="70%" />
      <div className="hero-skeleton-links">
        <span className="skeleton skeleton-btn" />
        <span className="skeleton skeleton-btn" />
      </div>
    </div>
  );
}

export function CardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="cards" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card">
          <span className="skeleton skeleton-cover" />
          <SkeletonLine width="65%" />
          <SkeletonLine width="90%" />
          <SkeletonLine width="45%" />
        </div>
      ))}
    </div>
  );
}

export function TimelineSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="timeline" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="timeline-item">
          <SkeletonLine width="7rem" />
          <SkeletonLine width="55%" />
          <SkeletonLine width="80%" />
        </div>
      ))}
    </div>
  );
}

export function SkillsSkeleton() {
  return (
    <div className="skill-groups" aria-hidden="true">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="skill-group">
          <SkeletonLine width="6rem" />
          <div className="tags" style={{ marginTop: "0.5rem" }}>
            {Array.from({ length: 4 + i }, (_, j) => (
              <span key={j} className="skeleton skeleton-tag" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
