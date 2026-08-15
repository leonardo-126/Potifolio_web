import { Link } from "react-router";

export function NotFound() {
  return (
    <div className="page centered">
      <div className="panel-card">
        <h1>404</h1>
        <p>Esta página não existe.</p>
        <Link className="primary" to="/">
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
