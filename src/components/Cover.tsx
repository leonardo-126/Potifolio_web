/**
 * Capa de um projeto. É decorativa (o título vem logo ao lado), por isso o
 * `alt` vazio; e some se a URL não carregar, em vez de mostrar a imagem quebrada.
 */
export function Cover({ src, className }: { src: string; className: string }) {
  return (
    <img
      className={className}
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      onError={(event) => {
        event.currentTarget.style.display = "none";
      }}
    />
  );
}
