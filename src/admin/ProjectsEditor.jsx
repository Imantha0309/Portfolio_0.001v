import { ColorField, TextAreaField, TextField } from "./Field.jsx";

export default function ProjectsEditor({ projects, onChange }) {
  const update = (i, patch) =>
    onChange(projects.map((p, j) => (j === i ? { ...p, ...patch } : p)));

  const setFeatured = (i) => onChange(projects.map((p, j) => ({ ...p, featured: j === i })));

  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= projects.length) return;
    const next = [...projects];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const remove = (i) => {
    if (!window.confirm(`Delete "${projects[i].title || "this project"}"?`)) return;
    onChange(projects.filter((_, j) => j !== i));
  };

  const add = () => {
    onChange([
      ...projects,
      {
        id: `p${Date.now().toString(36)}`,
        title: "New project",
        category: "Web Application",
        year: "",
        summary: "",
        stack: [],
        image: "",
        imageAlt: "",
        frameBg: "#f3f4f6",
        screenshots: [],
        liveUrl: "",
        repoUrl: "",
        featured: projects.length === 0,
      },
    ]);
  };

  const updateShot = (i, k, patch) =>
    update(i, {
      screenshots: projects[i].screenshots.map((s, j) => (j === k ? { ...s, ...patch } : s)),
    });

  const removeShot = (i, k) =>
    update(i, { screenshots: projects[i].screenshots.filter((_, j) => j !== k) });

  const addShot = (i) =>
    update(i, { screenshots: [...(projects[i].screenshots ?? []), { src: "", alt: "" }] });

  const setSteps = (i, value) => {
    const steps = value.split("\n").map((s) => s.trim()).filter(Boolean);
    const next = { ...projects[i] };
    if (steps.length) next.howItWorks = steps;
    else delete next.howItWorks;
    onChange(projects.map((p, j) => (j === i ? next : p)));
  };

  return (
    <section className="admin-section">
      <h3>Projects</h3>

      {projects.map((p, i) => (
        <details className="admin-entry" key={p.id}>
          <summary>
            <strong>{p.title || "(untitled)"}</strong>
            {p.featured && <span className="admin-badge">featured</span>}
            <span className="admin-hint">{p.category}</span>
          </summary>

          <div className="admin-entry-body">
            <div className="admin-grid">
              <TextField label="Title" value={p.title} onChange={(v) => update(i, { title: v })} />
              <TextField label="Category" value={p.category} onChange={(v) => update(i, { category: v })} />
              <TextField label="Year" value={p.year} onChange={(v) => update(i, { year: v })} placeholder="Leave empty to hide" />
              <TextField label="Role" value={p.role} onChange={(v) => update(i, { role: v })} placeholder="Leave empty to hide" />
              <TextAreaField
                className="admin-span-2"
                label="Description"
                rows={4}
                value={p.summary}
                onChange={(v) => update(i, { summary: v })}
              />
              <TextField
                className="admin-span-2"
                label="Tech tags (comma separated)"
                value={(p.stack ?? []).join(", ")}
                onChange={(v) =>
                  update(i, {
                    stack: v.split(",").map((t) => t.trim()).filter(Boolean),
                  })
                }
              />
              <TextField label="Image path" value={p.image} onChange={(v) => update(i, { image: v })} placeholder="/projects/name.png" />
              <TextField label="Image alt text" value={p.imageAlt} onChange={(v) => update(i, { imageAlt: v })} />
              <ColorField label="Frame background" value={p.frameBg} onChange={(v) => update(i, { frameBg: v })} />
              <TextField label="Live URL" value={p.liveUrl} onChange={(v) => update(i, { liveUrl: v })} />
              <TextField label="Source URL" value={p.repoUrl} onChange={(v) => update(i, { repoUrl: v })} />
              <div className="admin-field">
                <span>Featured</span>
                <label className="admin-check">
                  <input
                    type="radio"
                    name="featured-project"
                    checked={!!p.featured}
                    onChange={() => setFeatured(i)}
                  />
                  Show in the centre of the fan
                </label>
              </div>
              <TextAreaField
                className="admin-span-2"
                label={'"How it works" steps (one per line)'}
                rows={4}
                value={(p.howItWorks ?? []).join("\n")}
                onChange={(v) => setSteps(i, v)}
              />
            </div>

            <div className="admin-subhead">
              <span>Thumbnails</span>
              <button type="button" className="admin-btn admin-btn--small" onClick={() => addShot(i)}>
                Add screenshot
              </button>
            </div>
            {(p.screenshots ?? []).map((shot, k) => (
              <div className="admin-row" key={k}>
                <input
                  value={shot.src ?? ""}
                  placeholder="/projects/name/1.jpg"
                  onChange={(e) => updateShot(i, k, { src: e.target.value })}
                />
                <input
                  value={shot.alt ?? ""}
                  placeholder="Alt text"
                  onChange={(e) => updateShot(i, k, { alt: e.target.value })}
                />
                <button type="button" className="admin-btn admin-btn--small admin-btn--danger" onClick={() => removeShot(i, k)}>
                  Remove
                </button>
              </div>
            ))}

            {p.image && <img className="admin-thumb" src={p.image} alt="" />}

            <div className="admin-actions">
              <button type="button" className="admin-btn admin-btn--small" onClick={() => move(i, -1)}>
                Move up
              </button>
              <button type="button" className="admin-btn admin-btn--small" onClick={() => move(i, 1)}>
                Move down
              </button>
              <button type="button" className="admin-btn admin-btn--small admin-btn--danger" onClick={() => remove(i)}>
                Delete project
              </button>
            </div>
          </div>
        </details>
      ))}

      <div className="admin-actions">
        <button type="button" className="admin-btn" onClick={add}>
          Add project
        </button>
      </div>
    </section>
  );
}
