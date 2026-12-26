import { api } from "../lib/api.ts";
import { useApi } from "../hooks/useApi.ts";
import { useTypewriter } from "../hooks/useTypewriter.ts";
import { ErrorNote, HeroSkeleton } from "./State.tsx";

export function Hero() {
  const { data: profile, error, loading } = useApi(api.getProfile);
  const { displayed, done } = useTypewriter(profile?.headline ?? "", 50, 600);

  return (
    <header id="inicio" className="hero">
      {loading && <HeroSkeleton />}
      {error && <ErrorNote message={error} />}

      {profile && (
        <>
          {profile.available && (
            <span className="status">
              {profile.availability_note ?? "Disponível para novos projetos"}
            </span>
          )}
          <span className="role" aria-label={profile.headline}>
            {displayed}
            <span className={`cursor ${done ? "cursor-blink" : ""}`} aria-hidden="true">|</span>
          </span>
          <h1 className="hero-name">{profile.name}</h1>
          <p>{profile.bio}</p>

          <nav className="links" aria-label="Contato">
            <a className="primary" href={`mailto:${profile.email}`}>
              Fale comigo
            </a>
            {profile.socials.map((social) => (
              <a
                key={social.url}
                href={social.url}
                target="_blank"
                rel="noreferrer"
              >
                {social.label}
              </a>
            ))}
            {profile.resume_url && (
              <a href={profile.resume_url} target="_blank" rel="noreferrer">
                Currículo
              </a>
            )}
          </nav>
        </>
      )}
    </header>
  );
}
