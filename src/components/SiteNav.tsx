import { Link } from "react-router";

/** Os ids batem com os das `Section` do portfólio. */
const SECOES = [
  { id: "projetos", label: "Projetos" },
  { id: "skills", label: "Tecnologias" },
  { id: "experiencia", label: "Experiência" },
  { id: "contato", label: "Contato" },
];

/**
 * Barra fixa do site público. Os links levam a `/#secao` (e não só `#secao`)
 * para funcionarem também fora da página inicial, como na página de um projeto.
 */
export function SiteNav() {
  return (
    <header className="site-nav">
      <nav className="site-nav-inner" aria-label="Seções">
        {SECOES.map((secao) => (
          <Link key={secao.id} to={`/#${secao.id}`}>
            {secao.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
