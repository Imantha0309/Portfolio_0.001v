import { TextAreaField, TextField } from "./Field.jsx";

export default function SiteEditor({ site, onChange }) {
  const set = (patch) => onChange({ ...site, ...patch });

  const setList = (key, list) => set({ [key]: list });

  const updateItem = (key, i, patch, list) =>
    setList(
      key,
      list.map((item, j) => (j === i ? { ...item, ...patch } : item))
    );

  const removeItem = (key, i, list) => setList(key, list.filter((_, j) => j !== i));

  return (
    <section className="admin-section">
      <h3>Site</h3>
      <div className="admin-grid">
        <TextField label="Name" value={site.name} onChange={(v) => set({ name: v })} />
        <TextField label="Display name" value={site.displayName} onChange={(v) => set({ displayName: v })} />
        <TextField label="First line" value={site.firstLine} onChange={(v) => set({ firstLine: v })} />
        <TextField label="Role" value={site.role} onChange={(v) => set({ role: v })} />
        <TextField label="Email" value={site.email} onChange={(v) => set({ email: v })} />
        <TextAreaField
          className="admin-span-2"
          label="Intro"
          rows={3}
          value={site.intro}
          onChange={(v) => set({ intro: v })}
        />
      </div>

      <div className="admin-subhead">
        <span>Stats</span>
        <button
          type="button"
          className="admin-btn admin-btn--small"
          onClick={() => setList("stats", [...(site.stats ?? []), { value: "", label: "" }])}
        >
          Add stat
        </button>
      </div>
      {(site.stats ?? []).map((stat, i) => (
        <div className="admin-row admin-row--2" key={i}>
          <input
            value={stat.value ?? ""}
            placeholder="3+"
            onChange={(e) => updateItem("stats", i, { value: e.target.value }, site.stats)}
          />
          <input
            value={stat.label ?? ""}
            placeholder="Years Learning"
            onChange={(e) => updateItem("stats", i, { label: e.target.value }, site.stats)}
          />
          <button type="button" className="admin-btn admin-btn--small admin-btn--danger" onClick={() => removeItem("stats", i, site.stats)}>
            Remove
          </button>
        </div>
      ))}

      <div className="admin-subhead">
        <span>Navigation</span>
        <button
          type="button"
          className="admin-btn admin-btn--small"
          onClick={() => setList("nav", [...(site.nav ?? []), { label: "", href: "" }])}
        >
          Add link
        </button>
      </div>
      {(site.nav ?? []).map((item, i) => (
        <div className="admin-row admin-row--2" key={i}>
          <input
            value={item.label ?? ""}
            placeholder="Projects"
            onChange={(e) => updateItem("nav", i, { label: e.target.value }, site.nav)}
          />
          <input
            value={item.href ?? ""}
            placeholder="#projects"
            onChange={(e) => updateItem("nav", i, { href: e.target.value }, site.nav)}
          />
          <button type="button" className="admin-btn admin-btn--small admin-btn--danger" onClick={() => removeItem("nav", i, site.nav)}>
            Remove
          </button>
        </div>
      ))}
    </section>
  );
}
