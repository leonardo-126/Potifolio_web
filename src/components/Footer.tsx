import { api } from "../lib/api.ts";
import { useApi } from "../hooks/useApi.ts";

export function Footer() {
  const { data: profile } = useApi(api.getProfile);

  return (
    <footer className="footer">
      <div className="footer-inner">
        <p className="footer-credit">
          Feito com <span aria-label="amor">&#9825;</span> usando Laravel &amp;
          React
        </p>

        {profile && profile.socials.length > 0 && (
          <nav className="footer-links" aria-label="Redes sociais">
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
          </nav>
        )}

        <p className="footer-copy">
          &copy; {new Date().getFullYear()}
          {profile ? ` ${profile.name}` : ""}
        </p>
      </div>
    </footer>
  );
}
