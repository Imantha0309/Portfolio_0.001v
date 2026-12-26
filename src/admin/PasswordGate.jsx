import { useState } from "react";
import { PASSWORD_HASH } from "./config.js";

async function sha256(text) {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default function PasswordGate({ onUnlock }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!PASSWORD_HASH.trim()) {
      setError("No password hash is configured yet. Add one to src/admin/config.js (see README).");
      return;
    }
    if (!window.crypto?.subtle) {
      setError("This browser needs HTTPS or localhost to check the password.");
      return;
    }
    setBusy(true);
    try {
      const hash = await sha256(password);
      if (hash === PASSWORD_HASH.trim().toLowerCase()) onUnlock();
      else setError("Incorrect password.");
    } catch {
      setError("Could not check the password in this browser.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin">
      <div className="admin-gate">
        <h1 className="admin-title">Admin</h1>
        <p className="admin-hint">Enter the portfolio admin password.</p>
        <form onSubmit={submit}>
          <label className="admin-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              autoFocus
              autoComplete="current-password"
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {error && (
            <ul className="admin-errors">
              <li>{error}</li>
            </ul>
          )}
          <button className="admin-btn" type="submit" disabled={busy}>
            {busy ? "Checking…" : "Unlock"}
          </button>
          <a className="admin-hint" href="#/">
            Back to the site
          </a>
        </form>
      </div>
    </div>
  );
}
