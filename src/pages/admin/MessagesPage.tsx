import { useEffect, useState } from "react";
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

export function MessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [aberta, setAberta] = useState<ContactMessage | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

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

        <ul className="admin-list">
          {messages.map((message) => (
            <li key={message.id} className={message.read_at ? "" : "unread"}>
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
