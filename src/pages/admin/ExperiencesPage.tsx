import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Empty, ErrorNote, Loading } from "../../components/State.tsx";
import { ApiError, api, mensagemDoErro } from "../../lib/api.ts";
import type { Experience, ExperienceInput } from "../../types.ts";
import { Area, Feedback, Field, Repeater, Text } from "./parts.tsx";

const VAZIO: ExperienceInput = {
  role: "",
  company: "",
  company_url: null,
  location: null,
  description: null,
  started_at: "",
  ended_at: null,
  highlights: [],
};

export function ExperiencesPage() {
  const [experiences, setExperiences] = useState<Experience[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [editando, setEditando] = useState<number | null>(null);
  const [form, setForm] = useState<ExperienceInput>(VAZIO);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [ok, setOk] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function recarregar() {
    try {
      setExperiences(await api.admin.getExperiences());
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
      .getExperiences()
      .then((dados) => active && setExperiences(dados))
      .catch((error: unknown) => active && setLoadError(mensagemDoErro(error, "Falha ao carregar.")))

    return () => {
      active = false;
    };
  }, []);

  function limpar() {
    setEditando(null);
    setForm(VAZIO);
    setErrors({});
  }

  function editar(experience: Experience) {
    setEditando(experience.id);
    setForm({
      role: experience.role,
      company: experience.company,
      company_url: experience.company_url,
      location: experience.location,
      description: experience.description,
      started_at: experience.started_at,
      ended_at: experience.ended_at,
      highlights: experience.highlights,
    });
    setErrors({});
    setOk(null);
    setFailure(null);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    setOk(null);
    setFailure(null);

    try {
      if (editando === null) {
        await api.admin.createExperience(form);
      } else {
        await api.admin.updateExperience(editando, form);
      }

      await recarregar();
      setOk(editando === null ? "Experiência criada." : "Experiência atualizada.");
      limpar();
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

  async function remover(experience: Experience) {
    if (!confirm(`Remover "${experience.role} · ${experience.company}"?`)) return;

    try {
      await api.admin.deleteExperience(experience.id);
      await recarregar();
      if (editando === experience.id) limpar();
      setOk("Experiência removida.");
    } catch {
      setFailure("Não foi possível remover.");
    }
  }

  if (loadError) return <ErrorNote message={loadError} />;
  if (!experiences) return <Loading label="Carregando experiências…" />;

  return (
    <div className="admin-split">
      <section className="panel-card">
        <h2>Experiências</h2>

        {experiences.length === 0 && (
          <Empty message="Nenhuma experiência cadastrada." />
        )}

        <ul className="admin-list">
          {experiences.map((experience) => (
            <li key={experience.id}>
              <div>
                <strong>{experience.role}</strong>
                <span className="muted"> · {experience.company}</span>
                {experience.current && <span className="tag tag-on">atual</span>}
                <div className="muted">
                  {experience.started_at} → {experience.ended_at ?? "hoje"}
                </div>
              </div>
              <div className="row-actions">
                <button
                  type="button"
                  className="ghost"
                  onClick={() => editar(experience)}
                >
                  Editar
                </button>
                <button
                  type="button"
                  className="ghost danger"
                  onClick={() => void remover(experience)}
                >
                  Remover
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <form className="panel-card" onSubmit={submit} noValidate>
        <h2>{editando === null ? "Nova experiência" : "Editar experiência"}</h2>

        <Field name="role" label="Cargo" errors={errors}>
          <Text
            name="role"
            value={form.role}
            onChange={(v) => setForm({ ...form, role: v })}
          />
        </Field>

        <Field name="company" label="Empresa" errors={errors}>
          <Text
            name="company"
            value={form.company}
            onChange={(v) => setForm({ ...form, company: v })}
          />
        </Field>

        <Field name="company_url" label="Site da empresa" errors={errors}>
          <Text
            name="company_url"
            value={form.company_url ?? ""}
            onChange={(v) => setForm({ ...form, company_url: v || null })}
          />
        </Field>

        <Field name="location" label="Localização" errors={errors}>
          <Text
            name="location"
            value={form.location ?? ""}
            onChange={(v) => setForm({ ...form, location: v || null })}
          />
        </Field>

        <Field name="started_at" label="Entrada" errors={errors}>
          <Text
            name="started_at"
            type="date"
            value={form.started_at}
            onChange={(v) => setForm({ ...form, started_at: v })}
          />
        </Field>

        <Field
          name="ended_at"
          label="Saída"
          errors={errors}
          hint="Em branco significa cargo atual."
        >
          <Text
            name="ended_at"
            type="date"
            value={form.ended_at ?? ""}
            onChange={(v) => setForm({ ...form, ended_at: v || null })}
          />
        </Field>

        <Field name="description" label="Descrição" errors={errors}>
          <Area
            name="description"
            rows={4}
            value={form.description ?? ""}
            onChange={(v) => setForm({ ...form, description: v || null })}
          />
        </Field>

        <Repeater
          legend="Conquistas"
          items={form.highlights}
          addLabel="Adicionar conquista"
          onAdd={() => setForm({ ...form, highlights: [...form.highlights, ""] })}
          onRemove={(index) =>
            setForm({
              ...form,
              highlights: form.highlights.filter((_, i) => i !== index),
            })
          }
        >
          {(index) => (
            <>
              <input
                aria-label={`Conquista ${index + 1}`}
                value={form.highlights[index]}
                onChange={(event) =>
                  setForm({
                    ...form,
                    highlights: form.highlights.map((item, i) =>
                      i === index ? event.target.value : item,
                    ),
                  })
                }
              />
              {errors[`highlights.${index}`] && (
                <span className="field-error">
                  {errors[`highlights.${index}`][0]}
                </span>
              )}
            </>
          )}
        </Repeater>

        <div className="row-actions">
          <button type="submit" className="primary" disabled={saving}>
            {saving ? "Salvando…" : "Salvar"}
          </button>
          {editando !== null && (
            <button type="button" className="ghost" onClick={limpar}>
              Cancelar
            </button>
          )}
        </div>

        <Feedback ok={ok} error={failure} />
      </form>
    </div>
  );
}
