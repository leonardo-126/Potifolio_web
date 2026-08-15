import { NavLink, Outlet, useNavigate } from "react-router";
import { useAuth } from "../../auth/context.ts";

const ABAS = [
  { to: "/admin", label: "Perfil", end: true },
  { to: "/admin/projetos", label: "Projetos", end: false },
  { to: "/admin/skills", label: "Skills", end: false },
  { to: "/admin/experiencias", label: "Experiências", end: false },
  { to: "/admin/mensagens", label: "Mensagens", end: false },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function sair() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="admin">
      <header className="admin-top">
        <div>
          <strong>Painel</strong>
          <span className="muted"> · {user?.name}</span>
        </div>
        <div className="admin-top-actions">
          <a href="/" className="ghost">
            Ver site
          </a>
          <button type="button" className="ghost" onClick={sair}>
            Sair
          </button>
        </div>
      </header>

      <nav className="admin-tabs">
        {ABAS.map((aba) => (
          <NavLink
            key={aba.to}
            to={aba.to}
            end={aba.end}
            className={({ isActive }) => (isActive ? "tab active" : "tab")}
          >
            {aba.label}
          </NavLink>
        ))}
      </nav>

      <main className="admin-body">
        <Outlet />
      </main>
    </div>
  );
}
