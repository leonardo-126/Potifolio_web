import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ErrorNote, Loading } from "../../components/State.tsx";
import { ApiError, api, mensagemDoErro } from "../../lib/api.ts";
import type { Profile, Social } from "../../types.ts";
import { Area, Check, Feedback, Field, Repeater, Text } from "./parts.tsx";

const VAZIO: Profile = {
  name: "",
  headline: "",
  bio: "",
  email: "",
  location: null,
  available: true,
  availability_note: null,
  resume_url: null,
  socials: [],
};

export function ProfilePage() {
  const [form, setForm] = useState<Profile | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [ok, setOk] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    api.admin
      .getProfile()
      // O perfil pode não existir ainda; a API devolve um registro em branco.
      .then((profile) => active && setForm({ ...VAZIO, ...profile }))
      .catch((error: unknown) =>
        active ? setLoadError(mensagemDoErro(error, "Falha ao carregar.")) : null,
      );

    return () => {
      active = false;
    };
  }, []);

  function set<K extends keyof Profile>(key: K, value: Profile[K]) {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  }

  function setSocial(index: number, patch: Partial<Social>) {
    setForm((current) => {
      if (!current) return current;

      const socials = current.socials.map((social, i) =>
        i === index ? { ...social, ...patch } : social,
      );

      return { ...current, socials };
    });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!form) return;

    setSaving(true);
    setErrors({});
    setOk(null);
    setFailure(null);

    try {
      const salvo = await api.admin.saveProfile(form);

      setForm({ ...VAZIO, ...salvo });
      setOk("Perfil salvo.");
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors(error.errors);
        setFailure(error.message);
      } else {
        setFailure("Não foi possível salvar.");
      }
    } finally {
      setSaving(false);
    }
  }

  if (loadError) return <ErrorNote message={loadError} />;
  if (!form) return <Loading label="Carregando perfil…" />;

  return (
    <form className="panel-card" onSubmit={submit} noValidate>
      <h2>Perfil</h2>
      <p className="muted">O cabeçalho do site e os dados de contato.</p>

      <Field name="name" label="Nome" errors={errors}>
        <Text name="name" value={form.name} onChange={(v) => set("name", v)} />
      </Field>

      <Field name="headline" label="Headline" errors={errors}>
        <Text
          name="headline"
          value={form.headline}
          onChange={(v) => set("headline", v)}
        />
      </Field>

      <Field name="bio" label="Bio" errors={errors}>
        <Area name="bio" rows={5} value={form.bio} onChange={(v) => set("bio", v)} />
      </Field>

      <Field name="email" label="E-mail" errors={errors}>
        <Text
          name="email"
          type="email"
          value={form.email}
          onChange={(v) => set("email", v)}
        />
      </Field>

      <Field name="location" label="Localização" errors={errors}>
        <Text
          name="location"
          value={form.location ?? ""}
          onChange={(v) => set("location", v || null)}
        />
      </Field>

      <Field name="resume_url" label="Link do currículo" errors={errors}>
        <Text
          name="resume_url"
          value={form.resume_url ?? ""}
          onChange={(v) => set("resume_url", v || null)}
        />
      </Field>

      <Check
        name="available"
        label="Disponível para novos projetos"
        checked={form.available}
        onChange={(v) => set("available", v)}
      />

      <Field
        name="availability_note"
        label="Aviso de disponibilidade"
        errors={errors}
        hint="Aparece na tarja do topo. Em branco, usa o texto padrão."
      >
        <Text
          name="availability_note"
          value={form.availability_note ?? ""}
          onChange={(v) => set("availability_note", v || null)}
        />
      </Field>

      <Repeater
        legend="Redes"
        items={form.socials}
        addLabel="Adicionar rede"
        onAdd={() => set("socials", [...form.socials, { label: "", url: "" }])}
        onRemove={(index) =>
          set(
            "socials",
            form.socials.filter((_, i) => i !== index),
          )
        }
      >
        {(index) => (
          <>
            <input
              aria-label={`Nome da rede ${index + 1}`}
              placeholder="GitHub"
              value={form.socials[index].label}
              onChange={(event) => setSocial(index, { label: event.target.value })}
            />
            <input
              aria-label={`Link da rede ${index + 1}`}
              placeholder="https://github.com/usuario"
              value={form.socials[index].url}
              onChange={(event) => setSocial(index, { url: event.target.value })}
            />
            {errors[`socials.${index}.url`] && (
              <span className="field-error">
                {errors[`socials.${index}.url`][0]}
              </span>
            )}
          </>
        )}
      </Repeater>

      <button type="submit" className="primary" disabled={saving}>
        {saving ? "Salvando…" : "Salvar perfil"}
      </button>

      <Feedback ok={ok} error={failure} />
    </form>
  );
}
