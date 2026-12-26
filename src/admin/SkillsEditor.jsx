export default function SkillsEditor({ skills, onChange }) {
  const update = (i, patch) =>
    onChange(skills.map((s, j) => (j === i ? { ...s, ...patch } : s)));

  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= skills.length) return;
    const next = [...skills];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <section className="admin-section">
      <h3>Skills</h3>
      <p className="admin-hint">Order is clockwise from the top of the orbit.</p>

      {skills.map((s, i) => (
        <div className="admin-row" key={s.id ?? i}>
          <input
            value={s.label ?? ""}
            placeholder="Label"
            onChange={(e) => update(i, { label: e.target.value })}
          />
          <input
            value={s.icon ?? ""}
            placeholder="/icons/name.svg"
            onChange={(e) => update(i, { icon: e.target.value })}
          />
          <div className="admin-row-actions">
            <button type="button" className="admin-btn admin-btn--small" onClick={() => move(i, -1)}>
              ↑
            </button>
            <button type="button" className="admin-btn admin-btn--small" onClick={() => move(i, 1)}>
              ↓
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--small admin-btn--danger"
              onClick={() => onChange(skills.filter((_, j) => j !== i))}
            >
              ✕
            </button>
          </div>
        </div>
      ))}

      <div className="admin-actions">
        <button
          type="button"
          className="admin-btn"
          onClick={() =>
            onChange([
              ...skills,
              { id: `skill${Date.now().toString(36)}`, label: "New skill", icon: "/icons/react.svg" },
            ])
          }
        >
          Add skill
        </button>
      </div>
    </section>
  );
}
