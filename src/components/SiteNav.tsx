import { Link } from "react-router";
import { useSecaoAtual } from "../hooks/useSecaoAtual.ts";
import { ScrollProgress } from "./ScrollProgress.tsx";
import { ThemeToggle } from "./ThemeToggle.tsx";

/** Os ids batem com os das `Section` do portfólio, na mesma ordem. */
const SECOES = [
  { id: "projetos", label: "Projetos" },
  { id: "skills", label: "Tecnologias" },
  { id: "experiencia", label: "Experiência" },
  { id: "contato", label: "Contato" },
];

const IDS = SECOES.map((secao) => secao.id);

export function SiteNav() {
  const atual = useSecaoAtual(IDS);

  return (
    <header className="site-nav">
      <nav className="site-nav-inner" aria-label="Seções">
        {SECOES.map((secao) => (
          <Link
            key={secao.id}
            to={`/#${secao.id}`}
            aria-current={secao.id === atual ? "location" : undefined}
          >
            {secao.label}
          </Link>
        ))}
        <ThemeToggle />
      </nav>
      <ScrollProgress />
    </header>
  );
}
