import { useState } from "react";
import type { FormEvent } from "react";
import { ApiError, api } from "../lib/api.ts";
import { useReveal } from "../hooks/useReveal.ts";
import { Section } from "./Section.tsx";

type Status = "idle" | "sending" | "sent";

const EMPTY = { name: "", email: "", subject: "", message: "" };

export function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [failure, setFailure] = useState<string | null>(null);

  function update(field: keyof typeof EMPTY, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setStatus("sending");
    setErrors({});
    setFailure(null);

    try {
      await api.sendContact({
        ...form,
        subject: form.subject || undefined,
      });

      setForm(EMPTY);
      setStatus("sent");
    } catch (error) {
      setStatus("idle");

      if (error instanceof ApiError) {
        setErrors(error.errors);
        setFailure(error.message);
      } else {
        setFailure("Não foi possível enviar a mensagem.");
      }
    }
  }

  return (
    <Section id="contato" title="Contato">
      <ContactForm
        form={form}
        status={status}
        errors={errors}
        failure={failure}
        update={update}
        submit={submit}
      />
    </Section>
  );
}

function ContactForm({
  form,
  status,
  errors,
  failure,
  update,
  submit,
}: {
  form: typeof EMPTY;
  status: Status;
  errors: Record<string, string[]>;
  failure: string | null;
  update: (field: keyof typeof EMPTY, value: string) => void;
  submit: (event: FormEvent) => void;
}) {
  const ref = useReveal<HTMLFormElement>(1);

  return (
    <form ref={ref} className="form reveal-stagger" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="name">Nome</label>
          <input
            id="name"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            required
          />
          {errors.name && <span className="field-error">{errors.name[0]}</span>}
        </div>

        <div className="field">
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            required
          />
          {errors.email && (
            <span className="field-error">{errors.email[0]}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="subject">Assunto (opcional)</label>
          <input
            id="subject"
            value={form.subject}
            onChange={(event) => update("subject", event.target.value)}
          />
          {errors.subject && (
            <span className="field-error">{errors.subject[0]}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="message">Mensagem</label>
          <textarea
            id="message"
            rows={5}
            value={form.message}
            onChange={(event) => update("message", event.target.value)}
            required
          />
          {errors.message && (
            <span className="field-error">{errors.message[0]}</span>
          )}
        </div>

        <button type="submit" className="primary" disabled={status === "sending"}>
          {status === "sending" ? "Enviando…" : "Enviar mensagem"}
        </button>

        {status === "sent" && (
          <p className="state" role="status">
            Mensagem enviada. Retorno em breve.
          </p>
        )}
        {failure && (
          <p className="state state-error" role="alert">
            {failure}
          </p>
        )}
    </form>
  );
}
