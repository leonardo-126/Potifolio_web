import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Empty, ErrorNote, Loading } from "../../components/State.tsx";
import { ApiError, api, mensagemDoErro } from "../../lib/api.ts";
import type { AdminSkill, SkillCategory, SkillInput } from "../../types.ts";
import { Feedback, Field, Text } from "./parts.tsx";

const CATEGORIAS: { value: SkillCategory; label: string }[] = [
  { value: "backend", label: "Backend" },
  { value: "frontend", label: "Frontend" },
  { value: "database", label: "Banco de dados" },
  { value: "devops", label: "DevOps" },
  { value: "tooling", label: "Ferramentas" },
];

const VAZIO: SkillInput = {
  name: "",
  slug: "",
  category: "backend",
  level: 3,
  position: 0,
};

export function SkillsPage() {
  const [skills, setSkills] = useState<AdminSkill[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [editando, setEditando] = useState<number | null>(null);
  const [form, setForm] = useState<SkillInput>(VAZIO);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [ok, setOk] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function recarregar() {
    try {
      setSkills(await api.admin.getSkills());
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
      .getSkills()
      .then((dados) => active && setSkills(dados))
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

  function editar(skill: AdminSkill) {
    setEditando(skill.id);
    setForm({
      name: skill.name,
      slug: skill.slug,
      category: skill.category,
      level: skill.level,
      position: skill.position,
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
        await api.admin.createSkill(form);
      } else {
        await api.admin.updateSkill(editando, form);
      }

      await recarregar();
      setOk(editando === null ? "Skill criada." : "Skill atualizada.");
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

  async function remover(skill: AdminSkill) {
    if (!confirm(`Remover a skill "${skill.name}"?`)) return;

    try {
      await api.admin.deleteSkill(skill.id);
      await recarregar();
      if (editando === skill.id) limpar();
      setOk("Skill removida.");
    } catch {
      setFailure("Não foi possível remover.");
    }
  }

  if (loadError) return <ErrorNote message={loadError} />;
  if (!skills) return <Loading label="Carregando skills…" />;

  return (
    <div className="admin-split">
      <section className="panel-card">
        <h2>Skills</h2>

        {skills.length === 0 && <Empty message="Nenhuma skill cadastrada." />}

        <ul className="admin-list">
          {skills.map((skill) => (
            <li key={skill.id}>
              <div>
                <strong>{skill.name}</strong>
                <span className="muted">
                  {" "}
                  · {skill.category_label} · nível {skill.level}
                </span>
              </div>
              <div className="row-actions">
                <button type="button" className="ghost" onClick={() => editar(skill)}>
                  Editar
                </button>
                <button
                  type="button"
                  className="ghost danger"
                  onClick={() => void remover(skill)}
                >
                  Remover
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <form className="panel-card" onSubmit={submit} noValidate>
        <h2>{editando === null ? "Nova skill" : "Editar skill"}</h2>

        <Field name="name" label="Nome" errors={errors}>
          <Text
            name="name"
            value={form.name}
            onChange={(v) => setForm({ ...form, name: v })}
          />
        </Field>

        <Field
          name="slug"
          label="Slug"
          errors={errors}
          hint="Em branco, é derivado do nome."
        >
          <Text
            name="slug"
            value={form.slug ?? ""}
            onChange={(v) => setForm({ ...form, slug: v })}
          />
        </Field>

        <Field name="category" label="Categoria" errors={errors}>
          <select
            id="category"
            value={form.category}
            onChange={(event) =>
              setForm({ ...form, category: event.target.value as SkillCategory })
            }
          >
            {CATEGORIAS.map((categoria) => (
              <option key={categoria.value} value={categoria.value}>
                {categoria.label}
              </option>
            ))}
          </select>
        </Field>

        <Field name="level" label="Nível (1 a 5)" errors={errors}>
          <Text
            name="level"
            type="number"
            min={1}
            max={5}
            value={String(form.level)}
            onChange={(v) => setForm({ ...form, level: Number(v) })}
          />
        </Field>

        <Field
          name="position"
          label="Posição"
          errors={errors}
          hint="Menor aparece primeiro dentro da categoria."
        >
          <Text
            name="position"
            type="number"
            min={0}
            value={String(form.position)}
            onChange={(v) => setForm({ ...form, position: Number(v) })}
          />
        </Field>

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
