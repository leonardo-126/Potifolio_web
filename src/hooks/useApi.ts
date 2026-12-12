import { useEffect, useState } from "react";
import { ApiError } from "../lib/api.ts";

type State<T> = {
  data: T | null;
  error: string | null;
  /** Status HTTP da falha (0 se a API nem respondeu); `null` sem erro. */
  status: number | null;
  loading: boolean;
};

/**
 * Carrega um recurso da API uma vez.
 *
 * `load` precisa ser uma referência estável (use os métodos de `api`), senão o
 * efeito refaz a requisição a cada render.
 */
export function useApi<T>(load: () => Promise<T>): State<T> {
  const [state, setState] = useState<State<T>>({
    data: null,
    error: null,
    status: null,
    loading: true,
  });

  useEffect(() => {
    let active = true;

    load()
      .then((data) => {
        if (active) setState({ data, error: null, status: null, loading: false });
      })
      .catch((error: unknown) => {
        if (!active) return;

        setState({
          data: null,
          error:
            error instanceof ApiError
              ? error.message
              : "Não foi possível carregar os dados.",
          status: error instanceof ApiError ? error.status : null,
          loading: false,
        });
      });

    return () => {
      active = false;
    };
  }, [load]);

  return state;
}
