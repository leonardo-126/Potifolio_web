import { useEffect } from "react";
import { useLocation } from "react-router";
import type { NavState } from "../lib/nav.ts";

/** Gestos que indicam que a pessoa assumiu a rolagem. */
const INTERACAO = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

/** Por quanto tempo, no máximo, a âncora é perseguida enquanto a página cresce. */
const JANELA_MS = 4000;

/**
 * Rola até a âncora da URL (`/#projetos`) a cada navegação. O React Router não
 * faz isso sozinho, e a página pode chegar aqui vinda de outra rota — da página
 * de um projeto, por exemplo. O `key` muda a cada navegação, então clicar de
 * novo no mesmo link também rola.
 *
 * As seções buscam os dados depois de montar, e o que carrega acima da âncora
 * a empurra para baixo. Por isso o alinhamento é refeito a cada mudança de
 * tamanho da página, até a pessoa interagir ou a janela de tempo acabar.
 *
 * Navegações marcadas com `semRolar` (a troca de filtro dos projetos) mudam a
 * URL sem mexer na rolagem.
 */
export function useScrollToHash() {
  const { hash, key, state } = useLocation();
  const semRolar = (state as NavState | null)?.semRolar ?? false;

  useEffect(() => {
    const target =
      hash && !semRolar ? document.getElementById(hash.slice(1)) : null;
    if (!target) return;

    const observer = new ResizeObserver(() => target.scrollIntoView());
    observer.observe(document.body); // já dispara uma vez ao começar
    const timer = setTimeout(stop, JANELA_MS);

    for (const event of INTERACAO) {
      window.addEventListener(event, stop, { passive: true });
    }

    function stop() {
      observer.disconnect();
      clearTimeout(timer);
      for (const event of INTERACAO) window.removeEventListener(event, stop);
    }

    return stop;
  }, [hash, key, semRolar]);
}
