import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { Empty, ErrorNote, Loading } from "../../components/State.tsx";
import { ApiError, api, mensagemDoErro } from "../../lib/api.ts";
import type { ContactMessage } from "../../types.ts";
import { Feedback } from "./parts.tsx";

function quando(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

/** Minúsculas e sem acento, para "joao" achar "João". */
function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** `termo` já vem normalizado. */
function combina(message: ContactMessage, termo: string): boolean {
  return [message.name, message.email, message.subject ?? "", message.message]
    .some((campo) => normalizar(campo).includes(termo));
}

export function MessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [aberta, setAberta] = useState<ContactMessage | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  // Filtro e busca moram na URL (`?filtro=nao-lidas&busca=joao`): sobrevivem
  // a um recarregar e o link pode ser guardado.
  const [params, setParams] = useSearchParams();
  const soNaoLidas = params.get("filtro") === "nao-lidas";
  const busca = params.get("busca") ?? "";

  function mudar(chave: "filtro" | "busca", valor: string | null) {
    setParams(
      (atuais) => {
        const next = new URLSearchParams(atuais);

        if (valor) next.set(chave, valor);
        else next.delete(chave);

        return next;
      },
      { replace: true },
    );
  }

  function limparFiltros() {
    setParams({}, { replace: true });
  }

  async function recarregar() {
    try {
      setMessages(await api.admin.getMessages());
    } catch (error) {
      setLoadError(
        error instanceof ApiError ? error.message : "Falha ao carregar.",
      );
    }
  }

  // Carga inicial: o setState acontece no callback da promise, e não no corpo
  // do efeito, que dispararia renders em cascata.
  useEffect(() => {
    let active = true;

    api.admin
      .getMessages()
      .then((dados) => active && setMessages(dados))
      .catch((error: unknown) => active && setLoadError(mensagemDoErro(error, "Falha ao carregar.")))

    return () => {
      active = false;
    };
  }, []);

  // Abrir marca como lida na API; a lista é recarregada para refletir isso.
  async function abrir(message: ContactMessage) {
    try {
      setAberta(await api.admin.readMessage(message.id));
      await recarregar();
    } catch {
      setFailure("Não foi possível abrir a mensagem.");
    }
  }

  async function remover(message: ContactMessage) {
    if (!confirm(`Apagar a mensagem de ${message.name}?`)) return;

    try {
      await api.admin.deleteMessage(message.id);
      if (aberta?.id === message.id) setAberta(null);
      await recarregar();
      setOk("Mensagem apagada.");
    } catch {
      setFailure("Não foi possível apagar.");
    }
  }

  if (loadError) return <ErrorNote message={loadError} />;
  if (!messages) return <Loading label="Carregando mensagens…" />;

  const naoLidas = messages.filter((message) => !message.read_at).length;
  const termo = normalizar(busca.trim());
  const filtrando = soNaoLidas || termo !== "";

  // A aberta continua na lista mesmo que o filtro a exclua: abrir marca como
  // lida, e ela sumiria de "Não lidas" no clique, enquanto está sendo lida.
  const visiveis = messages.filter(
    (message) =>
      message.id === aberta?.id ||
      ((!soNaoLidas || !message.read_at) && (!termo || combina(message, termo))),
  );

  return (
    <div className="admin-split">
      <section className="panel-card">
        <h2>
          Mensagens
          {naoLidas > 0 && <span className="tag tag-on">{naoLidas} não lidas</span>}
        </h2>

        {messages.length === 0 && (
          <Empty message="Nenhuma mensagem recebida ainda." />
        )}

        {messages.length > 0 && (
          <div className="inbox-tools">
            <div className="filters" role="group" aria-label="Filtrar mensagens">
              <button
                type="button"
                className="filter"
                aria-pressed={!soNaoLidas}
                onClick={() => mudar("filtro", null)}
              >
                Todas <span className="filter-count">{messages.length}</span>
              </button>
              <button
                type="button"
                className="filter"
                aria-pressed={soNaoLidas}
                onClick={() => mudar("filtro", "nao-lidas")}
              >
                Não lidas <span className="filter-count">{naoLidas}</span>
              </button>
            </div>

            <input
              type="search"
              aria-label="Buscar mensagens"
              placeholder="Buscar nas mensagens"
              value={busca}
              onChange={(event) => mudar("busca", event.target.value)}
            />
          </div>
        )}

        {/* Anuncia o resultado do filtro para leitores de tela. */}
        <p className="sr-only" role="status">
          {filtrando && `${visiveis.length} de ${messages.length} mensagens.`}
        </p>

        {messages.length > 0 && visiveis.length === 0 && (
          <p className="state">
            Nenhuma mensagem com esse filtro.{" "}
            <button type="button" className="link-button" onClick={limparFiltros}>
              Ver todas
            </button>
          </p>
        )}

        <ul className="admin-list">
          {visiveis.map((message) => (
            <li
              key={message.id}
              className={[
                message.read_at ? "" : "unread",
                message.id === aberta?.id ? "open" : "",
              ].join(" ")}
              aria-current={message.id === aberta?.id ? "true" : undefined}
            >
              <div>
                <strong>{message.name}</strong>
                <span className="muted"> · {quando(message.created_at)}</span>
                <div className="muted">{message.subject ?? "(sem assunto)"}</div>
              </div>
              <div className="row-actions">
                <button
                  type="button"
                  className="ghost"
                  onClick={() => void abrir(message)}
                >
                  Abrir
                </button>
                <button
                  type="button"
                  className="ghost danger"
                  onClick={() => void remover(message)}
                >
                  Apagar
                </button>
              </div>
            </li>
          ))}
        </ul>

        <Feedback ok={ok} error={failure} />
      </section>

      <section className="panel-card">
        <h2>Leitura</h2>

        {!aberta && <p className="muted">Escolha uma mensagem à esquerda.</p>}

        {aberta && (
          <article className="message">
            <p>
              <strong>{aberta.name}</strong>{" "}
              <a href={`mailto:${aberta.email}`}>{aberta.email}</a>
            </p>
            <p className="muted">
              {aberta.subject ?? "(sem assunto)"} · {quando(aberta.created_at)}
              {aberta.ip_address && ` · ${aberta.ip_address}`}
            </p>
            <p className="message-body">{aberta.message}</p>
            <a className="primary" href={`mailto:${aberta.email}`}>
              Responder
            </a>
          </article>
        )}
      </section>
    </div>
  );
}
