import { useSyncExternalStore } from "react";

/**
 * Folga, em fração da altura da janela, entre onde um salto de âncora põe o
 * topo da seção e a linha que a torna atual.
 */
const FOLGA = 0.1;

/**
 * Avisa de tudo que pode trocar a seção atual: a rolagem, o tamanho da janela
 * e a página crescer quando uma seção termina de carregar os dados.
 */
function subscribe(onChange: () => void) {
  const observer = new ResizeObserver(onChange);
  observer.observe(document.body);
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);

  return () => {
    observer.disconnect();
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

function secaoAtual(ids: readonly string[]): string | null {
  const secoes = ids
    .map((id) => document.getElementById(id))
    .filter((secao) => secao !== null);

  if (secoes.length === 0) return null;

  const altura = window.innerHeight;

  // A linha fica logo abaixo de onde o salto de âncora deixa o topo da seção:
  // o `scroll-margin-top`, que desconta a barra fixa. Assim, clicar num link
  // marca a seção clicada, mesmo que a seguinte seja curta e também apareça.
  const base =
    parseFloat(getComputedStyle(secoes[0]).scrollMarginTop) + altura * FOLGA;

  // Na última meia tela da página, a linha desce até o pé da janela. Sem isso,
  // as seções do fim, que não conseguem subir até a barra, nunca seriam a atual.
  const restante =
    document.documentElement.scrollHeight - altura - window.scrollY;
  const descida = Math.min(1, Math.max(0, 1 - restante / (altura / 2)));
  const linha = base + (altura - base) * descida;

  let atual: string | null = null;

  for (const secao of secoes) {
    if (secao.getBoundingClientRect().top <= linha) atual = secao.id;
  }

  return atual;
}

/**
 * Id da seção que a pessoa está lendo: a última cujo topo já chegou perto da
 * barra fixa. No hero, antes de qualquer seção, é `null`; fora do portfólio,
 * onde as seções não existem, também.
 *
 * `ids` vai na ordem em que as seções aparecem na página.
 */
export function useSecaoAtual(ids: readonly string[]): string | null {
  return useSyncExternalStore(subscribe, () => secaoAtual(ids));
}
