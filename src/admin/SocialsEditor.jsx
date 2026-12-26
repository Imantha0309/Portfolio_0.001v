import { socialPaths } from "../data/socialPaths.js";
import { ColorField, NumberField, TextField } from "./Field.jsx";

const ICONS = Object.keys(socialPaths);

export default function SocialsEditor({ socials, onChange }) {
  const update = (i, patch) =>
    onChange(socials.map((s, j) => (j === i ? { ...s, ...patch } : s)));

  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= socials.length) return;
    const next = [...socials];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const remove = (i) => {
    if (!window.confirm(`Delete "${socials[i].label || "this link"}"?`)) return;
    onChange(socials.filter((_, j) => j !== i));
  };

  const add = () =>
    onChange([
      ...socials,
      {
        id: `link${Date.now().toString(36)}`,
        icon: ICONS[0],
        label: "New link",
        url: "https://",
        color: "#0a0a0a",
        sideColor: "#000000",
        duration: 18,
        startAngle: 0,
        floatDelay: 0,
        floatDuration: 5,
        floatDistance: 12,
      },
    ]);

  return (
    <section className="admin-section">
      <h3>Social links</h3>

      {socials.map((s, i) => (
        <details className="admin-entry" key={s.id}>
          <summary>
            <strong>{s.label || "(untitled)"}</strong>
            <span className="admin-hint">{s.url}</span>
          </summary>
          <div className="admin-entry-body">
            <div className="admin-grid">
              <label className="admin-field">
                <span>Icon</span>
                <select value={s.icon ?? ICONS[0]} onChange={(e) => update(i, { icon: e.target.value })}>
                  {ICONS.map((icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  ))}
                </select>
              </label>
              <TextField label="ID" value={s.id} onChange={(v) => update(i, { id: v })} />
              <TextField label="Label" value={s.label} onChange={(v) => update(i, { label: v })} />
              <TextField label="URL" value={s.url} onChange={(v) => update(i, { url: v })} />
              <ColorField label="Face colour" value={s.color} onChange={(v) => update(i, { color: v })} />
              <ColorField label="Side colour" value={s.sideColor} onChange={(v) => update(i, { sideColor: v })} />
              <TextField
                className="admin-span-2"
                label="Gradient (optional CSS value)"
                value={s.gradient}
                onChange={(v) => update(i, { gradient: v })}
                placeholder="linear-gradient(45deg, #F9A03F, #E1306C)"
              />
            </div>

            <div className="admin-subhead">
              <span>Animation</span>
            </div>
            <div className="admin-grid">
              <NumberField label="Duration (s)" value={s.duration} min={14} onChange={(v) => update(i, { duration: v })} />
              <NumberField label="Start angle" value={s.startAngle} onChange={(v) => update(i, { startAngle: v })} />
              <NumberField label="Float delay" value={s.floatDelay} step={0.1} onChange={(v) => update(i, { floatDelay: v })} />
              <NumberField label="Float duration" value={s.floatDuration} step={0.1} onChange={(v) => update(i, { floatDuration: v })} />
              <NumberField label="Float distance" value={s.floatDistance} onChange={(v) => update(i, { floatDistance: v })} />
            </div>

            <div className="admin-actions">
              <button type="button" className="admin-btn admin-btn--small" onClick={() => move(i, -1)}>
                Move up
              </button>
              <button type="button" className="admin-btn admin-btn--small" onClick={() => move(i, 1)}>
                Move down
              </button>
              <button type="button" className="admin-btn admin-btn--small admin-btn--danger" onClick={() => remove(i)}>
                Delete link
              </button>
            </div>
          </div>
        </details>
      ))}

      <div className="admin-actions">
        <button type="button" className="admin-btn" onClick={add}>
          Add social link
        </button>
      </div>
    </section>
  );
}
