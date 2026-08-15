import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { useAuth } from "../auth/context.ts";
import { ApiError } from "../lib/api.ts";

export function Login() {
  const { user, checking, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const destino = (location.state as { from?: string } | null)?.from ?? "/admin";

  // Já autenticado não precisa ver o formulário.
  if (!checking && user) {
    return <Navigate to={destino} replace />;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setErrors({});
    setFailure(null);

    try {
      await login(form);
      navigate(destino, { replace: true });
    } catch (error) {
      setSending(false);

      if (error instanceof ApiError) {
        setErrors(error.errors);
        // 429 vem do limite de tentativas, sem erros por campo.
        setFailure(error.errors.email ? null : error.message);
      } else {
        setFailure("Não foi possível entrar.");
      }
    }
  }

  return (
    <div className="page centered">
      <form className="panel-card login" onSubmit={submit} noValidate>
        <h1>Entrar no painel</h1>
        <p className="muted">Acesso restrito à administração do portfólio.</p>

        <div className="field">
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            value={form.email}
            onChange={(event) =>
              setForm({ ...form, email: event.target.value })
            }
            required
          />
          {errors.email && <span className="field-error">{errors.email[0]}</span>}
        </div>

        <div className="field">
          <label htmlFor="password">Senha</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={(event) =>
              setForm({ ...form, password: event.target.value })
            }
            required
          />
          {errors.password && (
            <span className="field-error">{errors.password[0]}</span>
          )}
        </div>

        <button type="submit" className="primary" disabled={sending}>
          {sending ? "Entrando…" : "Entrar"}
        </button>

        {failure && (
          <p className="state state-error" role="alert">
            {failure}
          </p>
        )}

        <Link className="muted back" to="/">
          ← Voltar ao site
        </Link>
      </form>
    </div>
  );
}
