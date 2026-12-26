// Dev-only middleware for the admin page: writes the exported data files
// into src/data and, on request, commits + pushes them so Vercel redeploys.
// It is never part of the production build (`apply: "serve"`).

import { execFile } from "node:child_process";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

const exec = promisify(execFile);

const ALLOWED_FILES = new Set(["site.js", "projects.js", "socials.js", "skills.js"]);
const MAX_BODY = 2 * 1024 * 1024;

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > MAX_BODY) {
        reject(new Error("Request body too large."));
        req.destroy();
      }
    });
    req.on("end", () => resolve(raw));
    req.on("error", reject);
  });
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

async function gitDeploy(root) {
  const options = { cwd: root, windowsHide: true };
  await exec("git", ["add", "src/data"], options);
  const { stdout } = await exec("git", ["status", "--porcelain", "src/data"], options);
  if (!stdout.trim()) return { ok: true, message: "No file changes to push." };
  await exec("git", ["commit", "-m", "Update portfolio content from admin"], options);
  await exec("git", ["push"], options);
  return { ok: true, message: "Pushed to GitHub. Vercel will redeploy." };
}

export default function adminSavePlugin() {
  let root = process.cwd();

  return {
    name: "portfolio-admin-save",
    apply: "serve",
    configResolved(config) {
      root = config.root;
    },
    configureServer(server) {
      server.middlewares.use("/__admin/save", async (req, res) => {
        if (req.method !== "POST") {
          return sendJson(res, 405, { ok: false, error: "Use POST." });
        }

        try {
          const payload = JSON.parse(await readBody(req));
          const entries = Object.entries(payload?.files ?? {});
          if (entries.length === 0) throw new Error("No files in the request.");

          // Validate everything before touching the disk.
          for (const [name, text] of entries) {
            if (!ALLOWED_FILES.has(name)) throw new Error(`Refusing to write ${name}.`);
            if (typeof text !== "string" || !text.trim()) throw new Error(`${name} is empty.`);
          }

          for (const [name, text] of entries) {
            await writeFile(path.join(root, "src", "data", name), text, "utf8");
          }

          let deploy = null;
          if (payload.deploy) {
            try {
              deploy = await gitDeploy(root);
            } catch (err) {
              const detail = (err.stderr || err.message || "git failed").toString().trim();
              deploy = { ok: false, message: detail };
            }
          }

          sendJson(res, 200, { ok: true, saved: entries.map(([name]) => name), deploy });
        } catch (err) {
          sendJson(res, 400, { ok: false, error: err.message });
        }
      });
    },
  };
}
