import { Navigate, Outlet, useLocation } from "react-router";
import { Loading } from "../components/State.tsx";
import { useAuth } from "./context.ts";

/**
 * Guarda das rotas do painel. Manda para o login guardando de onde veio, para
 * voltar ao destino depois de autenticar.
 */
export function RequireAuth() {
  const { user, checking } = useAuth();
  const location = useLocation();

  if (checking) {
    return <Loading label="Verificando sessão…" />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <Outlet />;
}
