import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { UNAUTHORIZED_EVENT, api, tokenStore } from "../lib/api.ts";
import type { LoginInput } from "../types.ts";
import type { User } from "../types.ts";
import { AuthContext } from "./context.ts";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  // Sem token guardado não há o que verificar: já começa resolvido, em vez de
  // um setState logo na entrada do efeito.
  const [checking, setChecking] = useState(() => Boolean(tokenStore.get()));

  // Valida o token guardado contra a API. Sem isso, um token revogado deixaria
  // o painel abrir só para falhar em cada requisição.
  useEffect(() => {
    if (!tokenStore.get()) {
      return;
    }

    let active = true;

    api
      .me()
      .then((me) => active && setUser(me))
      .catch(() => active && setUser(null))
      .finally(() => active && setChecking(false));

    return () => {
      active = false;
    };
  }, []);

  // Um 401 em qualquer requisição derruba a sessão na hora.
  useEffect(() => {
    const drop = () => setUser(null);

    window.addEventListener(UNAUTHORIZED_EVENT, drop);

    return () => window.removeEventListener(UNAUTHORIZED_EVENT, drop);
  }, []);

  const login = useCallback(async (input: LoginInput) => {
    const { token, user: logged } = await api.login(input);

    tokenStore.set(token);
    setUser(logged);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // Se a API não responder, a sessão local cai do mesmo jeito.
    } finally {
      tokenStore.clear();
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, checking, login, logout }),
    [user, checking, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
