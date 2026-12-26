import { Link } from "react-router";
import { DotGrid } from "../components/DotGrid.tsx";
import { SiteNav } from "../components/SiteNav.tsx";

export function NotFound() {
  return (
    <>
      <SiteNav />
      <DotGrid />

      <div className="page not-found">
        <span className="not-found-code">404</span>
        <h1>Página não encontrada</h1>
        <p>O endereço pode ter mudado ou a página nunca existiu.</p>
        <nav className="links">
          <Link className="primary" to="/">
            Voltar ao início
          </Link>
        </nav>
      </div>
    </>
  );
}
