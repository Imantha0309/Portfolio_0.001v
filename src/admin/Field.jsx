export function TextField({ label, value, onChange, placeholder, type = "text", className = "" }) {
  return (
    <label className={`admin-field ${className}`}>
      <span>{label}</span>
      <input
        type={type}
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

export function NumberField({ label, value, onChange, min, max, step = 1 }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      <input
        type="number"
        value={Number.isFinite(value) ? value : 0}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

export function TextAreaField({ label, value, onChange, rows = 4, className = "" }) {
  return (
    <label className={`admin-field ${className}`}>
      <span>{label}</span>
      <textarea rows={rows} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function ColorField({ label, value, onChange }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      <input type="color" value={value || "#ffffff"} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
