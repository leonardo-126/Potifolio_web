import type { ReactNode } from "react";

type Errors = Record<string, string[]>;

/**
 * Rótulo + controle + erro de validação da API, na mesma marcação que o
 * formulário de contato do site já usa.
 */
export function Field({
  name,
  label,
  errors,
  hint,
  children,
}: {
  name: string;
  label: string;
  errors: Errors;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {children}
      {hint && <span className="hint">{hint}</span>}
      {errors[name] && <span className="field-error">{errors[name][0]}</span>}
    </div>
  );
}

export function Text({
  name,
  value,
  onChange,
  type = "text",
  ...rest
}: {
  name: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  [key: string]: unknown;
}) {
  return (
    <input
      id={name}
      name={name}
      type={type}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      {...rest}
    />
  );
}

export function Area({
  name,
  value,
  onChange,
  rows = 4,
}: {
  name: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <textarea
      id={name}
      name={name}
      rows={rows}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export function Check({
  name,
  label,
  checked,
  onChange,
}: {
  name: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="check" htmlFor={name}>
      <input
        id={name}
        name={name}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}

/**
 * Lista de textos livres que cresce sob demanda — usada pelos `socials` do
 * perfil e pelos `highlights` das experiências.
 */
export function Repeater({
  legend,
  items,
  onAdd,
  onRemove,
  addLabel,
  children,
}: {
  legend: string;
  items: unknown[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  addLabel: string;
  children: (index: number) => ReactNode;
}) {
  return (
    <fieldset className="repeater">
      <legend>{legend}</legend>

      {items.length === 0 && <p className="muted">Nenhum item.</p>}

      {items.map((_, index) => (
        <div className="repeater-row" key={index}>
          {children(index)}
          <button
            type="button"
            className="ghost danger"
            onClick={() => onRemove(index)}
            aria-label={`Remover item ${index + 1}`}
          >
            Remover
          </button>
        </div>
      ))}

      <button type="button" className="ghost" onClick={onAdd}>
        {addLabel}
      </button>
    </fieldset>
  );
}

/** Faixa de feedback depois de salvar ou falhar. */
export function Feedback({
  ok,
  error,
}: {
  ok: string | null;
  error: string | null;
}) {
  return (
    <>
      {ok && (
        <p className="state state-ok" role="status">
          {ok}
        </p>
      )}
      {error && (
        <p className="state state-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
