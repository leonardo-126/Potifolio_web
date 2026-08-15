import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Empty, ErrorNote, Loading } from "../../components/State.tsx";
import { ApiError, api, mensagemDoErro } from "../../lib/api.ts";
import type { AdminProject, AdminSkill, ProjectInput } from "../../types.ts";
import { Area, Check, Feedback, Field, Text } from "./parts.tsx";

const VAZIO: ProjectInput = {
  title: "",
  slug: "",
  summary: "",
  description: null,
  cover_url: null,
  repository_url: null,
  live_url: null,
  year: null,
  featured: false,
  published: true,
  position: 0,
  skills: [],
};

export function ProjectsPage() {
  const [projects, setProjects] = useState<AdminProject[] | null>(null);
  const [skills, setSkills] = useState<AdminSkill[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [editando, setEditando] = useState<number | null>(null);
  const [form, setForm] = useState<ProjectInput>(VAZIO);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [ok, setOk] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function recarregar() {
    try {
      const [lista, stack] = await Promise.all([
        api.admin.getProjects(),
        api.admin.getSkills(),
      ]);

      setProjects(lista);
      setSkills(stack);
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

    Promise.all([api.admin.getProjects(), api.admin.getSkills()])
      .then(([lista, stack]) => {
        if (!active) return;

        setProjects(lista);
        setSkills(stack);
      })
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

  function editar(project: AdminProject) {
    setEditando(project.id);
    setForm({
      title: project.title,
      slug: project.slug,
      summary: project.summary,
      description: project.description,
      cover_url: project.cover_url,
      repository_url: project.repository_url,
      live_url: project.live_url,
      year: project.year,
      featured: project.featured,
      published: project.published,
      position: project.position,
      skills: project.skill_ids,
    });
    setErrors({});
    setOk(null);
    setFailure(null);
  }

  function alternarSkill(id: number) {
    setForm((current) => ({
      ...current,
      skills: current.skills.includes(id)
        ? current.skills.filter((s) => s !== id)
        : [...current.skills, id],
    }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    setOk(null);
    setFailure(null);

    try {
      if (editando === null) {
        await api.admin.createProject(form);
      } else {
        await api.admin.updateProject(editando, form);
      }

      await recarregar();
      setOk(editando === null ? "Projeto criado." : "Projeto atualizado.");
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

  async function remover(project: AdminProject) {
    if (!confirm(`Remover o projeto "${project.title}"?`)) return;

    try {
      await api.admin.deleteProject(project.id);
      await recarregar();
      if (editando === project.id) limpar();
      setOk("Projeto removido.");
    } catch {
      setFailure("Não foi possível remover.");
    }
  }

  if (loadError) return <ErrorNote message={loadError} />;
  if (!projects) return <Loading label="Carregando projetos…" />;

  return (
    <div className="admin-split">
      <section className="panel-card">
        <h2>Projetos</h2>

        {projects.length === 0 && <Empty message="Nenhum projeto cadastrado." />}

        <ul className="admin-list">
          {projects.map((project) => (
            <li key={project.id}>
              <div>
                <strong>{project.title}</strong>
                {!project.published && <span className="tag">rascunho</span>}
                {project.featured && <span className="tag tag-on">destaque</span>}
                <div className="muted">{project.summary}</div>
              </div>
              <div className="row-actions">
                <button
                  type="button"
                  className="ghost"
                  onClick={() => editar(project)}
                >
                  Editar
                </button>
                <button
                  type="button"
                  className="ghost danger"
                  onClick={() => void remover(project)}
                >
                  Remover
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <form className="panel-card" onSubmit={submit} noValidate>
        <h2>{editando === null ? "Novo projeto" : "Editar projeto"}</h2>

        <Field name="title" label="Título" errors={errors}>
          <Text
            name="title"
            value={form.title}
            onChange={(v) => setForm({ ...form, title: v })}
          />
        </Field>

        <Field
          name="slug"
          label="Slug"
          errors={errors}
          hint="Em branco, é derivado do título. Faz parte da URL do projeto."
        >
          <Text
            name="slug"
            value={form.slug ?? ""}
            onChange={(v) => setForm({ ...form, slug: v })}
          />
        </Field>

        <Field name="summary" label="Resumo" errors={errors}>
          <Area
            name="summary"
            rows={2}
            value={form.summary}
            onChange={(v) => setForm({ ...form, summary: v })}
          />
        </Field>

        <Field name="description" label="Descrição" errors={errors}>
          <Area
            name="description"
            rows={6}
            value={form.description ?? ""}
            onChange={(v) => setForm({ ...form, description: v || null })}
          />
        </Field>

        <Field name="repository_url" label="Repositório" errors={errors}>
          <Text
            name="repository_url"
            value={form.repository_url ?? ""}
            onChange={(v) => setForm({ ...form, repository_url: v || null })}
          />
        </Field>

        <Field name="live_url" label="Link do projeto no ar" errors={errors}>
          <Text
            name="live_url"
            value={form.live_url ?? ""}
            onChange={(v) => setForm({ ...form, live_url: v || null })}
          />
        </Field>

        <Field name="cover_url" label="Imagem de capa" errors={errors}>
          <Text
            name="cover_url"
            value={form.cover_url ?? ""}
            onChange={(v) => setForm({ ...form, cover_url: v || null })}
          />
        </Field>

        <Field name="year" label="Ano" errors={errors}>
          <Text
            name="year"
            type="number"
            min={1901}
            max={2155}
            value={form.year === null ? "" : String(form.year)}
            onChange={(v) => setForm({ ...form, year: v ? Number(v) : null })}
          />
        </Field>

        <Field
          name="position"
          label="Posição"
          errors={errors}
          hint="Menor aparece primeiro."
        >
          <Text
            name="position"
            type="number"
            min={0}
            value={String(form.position)}
            onChange={(v) => setForm({ ...form, position: Number(v) })}
          />
        </Field>

        <Check
          name="published"
          label="Publicado (aparece no site)"
          checked={form.published}
          onChange={(v) => setForm({ ...form, published: v })}
        />

        <Check
          name="featured"
          label="Destaque"
          checked={form.featured}
          onChange={(v) => setForm({ ...form, featured: v })}
        />

        <fieldset className="repeater">
          <legend>Stack</legend>

          {skills.length === 0 && (
            <p className="muted">Cadastre skills para vinculá-las aqui.</p>
          )}

          <div className="chips">
            {skills.map((skill) => (
              <label
                key={skill.id}
                className={form.skills.includes(skill.id) ? "chip on" : "chip"}
              >
                <input
                  type="checkbox"
                  checked={form.skills.includes(skill.id)}
                  onChange={() => alternarSkill(skill.id)}
                />
                {skill.name}
              </label>
            ))}
          </div>
        </fieldset>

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
