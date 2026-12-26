const DRAFT_KEY = "portfolio-admin-draft-v1";
const PREVIOUS_KEY = "portfolio-admin-previous-draft-v1";

function read(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadDraft() {
  return read(DRAFT_KEY);
}

export function saveDraft(draft) {
  return write(DRAFT_KEY, draft);
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* storage blocked */
  }
}

// Keep a copy of the draft that was replaced by an import.
export function backupDraft(draft) {
  return write(PREVIOUS_KEY, draft);
}

export function loadPreviousDraft() {
  return read(PREVIOUS_KEY);
}

export function clearPreviousDraft() {
  try {
    localStorage.removeItem(PREVIOUS_KEY);
  } catch {
    /* storage blocked */
  }
}
