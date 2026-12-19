import { Link } from "react-router";
import { useSecaoAtual } from "../hooks/useSecaoAtual.ts";

/** Os ids batem com os das `Section` do portfólio, na mesma ordem. */
const SECOES = [
  { id: "projetos", label: "Projetos" },
  { id: "skills", label: "Tecnologias" },
  { id: "experiencia", label: "Experiência" },
  { id: "contato", label: "Contato" },
];

const IDS = SECOES.map((secao) => secao.id);

/**
 * Barra fixa do site público. Os links levam a `/#secao` (e não só `#secao`)
 * para funcionarem também fora da página inicial, como na página de um projeto.
 *
 * O link da seção que está na tela fica marcado com `aria-current`, que também
 * é o gancho do destaque no CSS.
 */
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
      </nav>
    </header>
  );
}
