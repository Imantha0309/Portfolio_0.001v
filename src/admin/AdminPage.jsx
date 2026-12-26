import { useEffect, useMemo, useState } from "react";
import { site as sourceSite } from "../data/site.js";
import { projects as sourceProjects } from "../data/projects.js";
import { socials as sourceSocials } from "../data/socials.js";
import { skills as sourceSkills } from "../data/skills.js";
import { socialPaths } from "../data/socialPaths.js";
import PasswordGate from "./PasswordGate.jsx";
import ProjectsEditor from "./ProjectsEditor.jsx";
import SiteEditor from "./SiteEditor.jsx";
import SocialsEditor from "./SocialsEditor.jsx";
import SkillsEditor from "./SkillsEditor.jsx";
import { exportProjects, exportSite, exportSkills, exportSocials } from "./exporters.js";
import { validateDraft } from "./validate.js";
import {
  backupDraft,
  clearDraft,
  clearPreviousDraft,
  loadDraft,
  loadPreviousDraft,
  saveDraft,
} from "./storage.js";
import "./admin.css";

const UNLOCK_KEY = "portfolio-admin-unlocked";

const TABS = [
  { id: "projects", label: "Projects" },
  { id: "site", label: "Site" },
  { id: "socials", label: "Socials" },
  { id: "skills", label: "Skills" },
  { id: "export", label: "Export & Import" },
];

const clone = (value) => JSON.parse(JSON.stringify(value));

function sourceDraft() {
  return {
    site: clone(sourceSite),
    projects: clone(sourceProjects),
    socials: clone(sourceSocials).map((s) => ({
      ...s,
      icon: socialPaths[s.id] ? s.id : Object.keys(socialPaths)[0],
    })),
    skills: clone(sourceSkills),
  };
}

function normalizeDraft(data) {
  if (
    !data ||
    typeof data !== "object" ||
    !data.site ||
    !Array.isArray(data.projects) ||
    !Array.isArray(data.socials) ||
    !Array.isArray(data.skills)
  ) {
    return null;
  }
  return {
    ...data,
    socials: data.socials.map((s) => ({
      ...s,
      icon: s.icon ?? (socialPaths[s.id] ? s.id : Object.keys(socialPaths)[0]),
    })),
  };
}

function downloadFile(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/javascript;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const field = document.createElement("textarea");
      field.value = text;
      field.style.cssText = "position:fixed;left:-9999px;top:0";
      document.body.appendChild(field);
      field.select();
      const ok = document.execCommand("copy");
      field.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export default function AdminPage() {
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem(UNLOCK_KEY) === "1");
  const [draft, setDraft] = useState(() => normalizeDraft(loadDraft()) ?? sourceDraft());
  const [tab, setTab] = useState("projects");
  const [importErrors, setImportErrors] = useState([]);
  const [importMessage, setImportMessage] = useState("");
  const [hasPrevious, setHasPrevious] = useState(() => !!loadPreviousDraft());
  const [copied, setCopied] = useState("");
  const [saveState, setSaveState] = useState({ status: "idle", message: "" });
  const isDev = import.meta.env.DEV;

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Admin · Portfolio";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);
    return () => {
      document.title = prevTitle;
      meta.remove();
    };
  }, []);

  useEffect(() => {
    saveDraft(draft);
  }, [draft]);

  const files = useMemo(
    () => ({
      "site.js": exportSite(draft.site),
      "projects.js": exportProjects(draft.projects),
      "socials.js": exportSocials(draft.socials),
      "skills.js": exportSkills(draft.skills),
    }),
    [draft]
  );

  if (!unlocked) {
    return (
      <PasswordGate
        onUnlock={() => {
          sessionStorage.setItem(UNLOCK_KEY, "1");
          setUnlocked(true);
        }}
      />
    );
  }

  const lock = () => {
    sessionStorage.removeItem(UNLOCK_KEY);
    setUnlocked(false);
  };

  const onImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setImportMessage("");

    let raw;
    try {
      raw = JSON.parse(await file.text());
    } catch (err) {
      setImportErrors([`Invalid JSON: ${err.message}`]);
      return;
    }

    const errors = validateDraft(raw);
    if (errors.length) {
      setImportErrors(errors);
      return;
    }

    const next = normalizeDraft(raw);
    backupDraft(draft);
    setDraft(next);
    setHasPrevious(true);
    setImportErrors([]);
    setImportMessage("Backup imported. Your previous draft was kept so you can undo.");
  };

  const undoImport = () => {
    const previous = normalizeDraft(loadPreviousDraft());
    if (!previous) return;
    setDraft(previous);
    clearPreviousDraft();
    setHasPrevious(false);
    setImportErrors([]);
    setImportMessage("Previous draft restored.");
  };

  const resetToSource = () => {
    if (!window.confirm("Discard this draft and reload the content from src/data?")) return;
    setDraft(sourceDraft());
    clearDraft();
    setImportErrors([]);
    setImportMessage("Draft reset to the content in src/data.");
  };

  const onCopy = async (name, text) => {
    const ok = await copyText(text);
    setCopied(ok ? name : "");
    if (!ok) window.alert("Could not copy. Select the text and copy it manually.");
  };

  const downloadAll = async () => {
    for (const [name, text] of Object.entries(files)) {
      downloadFile(name, text);
      await new Promise((resolve) => setTimeout(resolve, 350));
    }
  };

  // Dev server only: writes src/data and, when asked, commits + pushes to
  // trigger a Vercel redeploy (see scripts/adminSavePlugin.js).
  const saveToDisk = async (deploy = false) => {
    if (deploy && !window.confirm("Save, commit and push to GitHub? Vercel will redeploy the site.")) {
      return;
    }
    setSaveState({ status: "saving", message: deploy ? "Saving and deploying…" : "Saving…" });
    try {
      const res = await fetch("/__admin/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ files, deploy }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || `Save failed (${res.status}).`);

      if (data.deploy && !data.deploy.ok) {
        setSaveState({
          status: "error",
          message: `Saved files, but the deploy failed: ${data.deploy.message}`,
        });
      } else if (data.deploy) {
        setSaveState({ status: "saved", message: `Saved. ${data.deploy.message}` });
      } else {
        setSaveState({ status: "saved", message: `Saved ${data.saved.join(", ")} to src/data.` });
      }
    } catch (err) {
      setSaveState({
        status: "error",
        message: `${err.message} Use the Export tab to download the files instead.`,
      });
    }
  };

  const saveActions = isDev && (
    <>
      <button
        type="button"
        className="admin-btn admin-btn--primary"
        disabled={saveState.status === "saving"}
        onClick={() => saveToDisk(false)}
      >
        {saveState.status === "saving" ? "Saving…" : "Save"}
      </button>
      <button
        type="button"
        className="admin-btn"
        disabled={saveState.status === "saving"}
        onClick={() => saveToDisk(true)}
      >
        Save &amp; deploy
      </button>
    </>
  );

  return (
    <div className="admin">
      <div className="admin-shell">
        <p className="admin-banner" role="status">
          {isDev
            ? "Draft is saved in this browser. Press Save to write it to src/data."
            : "Changes are saved only in this browser until you export and redeploy."}
        </p>

        <header className="admin-head">
          <h1 className="admin-title">Content admin</h1>
          <div className="admin-head-actions">
            {saveActions}
            <a className="admin-btn" href="#/">
              View site
            </a>
            <button type="button" className="admin-btn" onClick={lock}>
              Lock
            </button>
          </div>
        </header>

        {saveState.message && (
          <p
            className={saveState.status === "error" ? "admin-error" : "admin-ok"}
            role="status"
          >
            {saveState.message}
          </p>
        )}

        <nav className="admin-tabs" aria-label="Admin sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`admin-tab${tab === t.id ? " is-active" : ""}`}
              aria-current={tab === t.id ? "page" : undefined}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {tab === "projects" && (
          <ProjectsEditor
            projects={draft.projects}
            onChange={(projects) => setDraft((d) => ({ ...d, projects }))}
          />
        )}
        {tab === "site" && (
          <SiteEditor site={draft.site} onChange={(site) => setDraft((d) => ({ ...d, site }))} />
        )}
        {tab === "socials" && (
          <SocialsEditor
            socials={draft.socials}
            onChange={(socials) => setDraft((d) => ({ ...d, socials }))}
          />
        )}
        {tab === "skills" && (
          <SkillsEditor skills={draft.skills} onChange={(skills) => setDraft((d) => ({ ...d, skills }))} />
        )}

        {tab === "export" && (
          <>
            <section className="admin-section">
              <h3>Import JSON backup</h3>
              <p className="admin-hint">
                Nothing is replaced unless the whole file is valid. The current draft is kept for undo.
              </p>
              <input type="file" accept="application/json,.json" onChange={onImportFile} />
              {importErrors.length > 0 && (
                <ul className="admin-errors">
                  {importErrors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </ul>
              )}
              {importMessage && <p className="admin-ok">{importMessage}</p>}
              <div className="admin-actions">
                {hasPrevious && (
                  <button type="button" className="admin-btn" onClick={undoImport}>
                    Undo last import
                  </button>
                )}
                <button type="button" className="admin-btn admin-btn--danger" onClick={resetToSource}>
                  Reset to source
                </button>
                <button
                  type="button"
                  className="admin-btn"
                  onClick={() => downloadFile("portfolio-backup.json", JSON.stringify(draft, null, 2))}
                >
                  Download JSON backup
                </button>
              </div>
            </section>

            <section className="admin-section">
              <h3>Export</h3>
              <p className="admin-hint">
                {isDev
                  ? "Press Save to write these files into src/data, or copy them there by hand."
                  : "Paste each file into src/data/, then redeploy the site."}
              </p>
              <div className="admin-actions">
                <button type="button" className="admin-btn" onClick={downloadAll}>
                  Download all
                </button>
              </div>

              {Object.entries(files).map(([name, text]) => (
                <details className="admin-file" key={name}>
                  <summary>
                    <code>{name}</code>
                  </summary>
                  <div className="admin-file-actions">
                    <button type="button" className="admin-btn admin-btn--small" onClick={() => onCopy(name, text)}>
                      {copied === name ? "Copied ✓" : "Copy"}
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--small"
                      onClick={() => downloadFile(name, text)}
                    >
                      Download
                    </button>
                  </div>
                  <textarea readOnly rows={12} value={text} spellCheck={false} />
                </details>
              ))}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
