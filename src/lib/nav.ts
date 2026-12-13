/** Estado que acompanha algumas navegações do site público (`location.state`). */
export type NavState = {
  /** Só trocou o filtro: a URL muda, mas a página não deve rolar. */
  semRolar?: boolean;
  /** Busca da lista de onde o projeto foi aberto (`?tech=react`), para voltar a ela. */
  lista?: string;
};
