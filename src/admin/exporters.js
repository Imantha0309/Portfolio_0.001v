// Turns the admin draft back into the ES module source of each data file.

function fmtPrimitive(value) {
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "null";
}

function keyName(key) {
  return /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key);
}

function pretty(value, depth = 0) {
  const pad = "  ".repeat(depth);
  const padIn = "  ".repeat(depth + 1);

  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    const simple = value.every((v) => v === null || typeof v !== "object");
    if (simple) return `[${value.map(fmtPrimitive).join(", ")}]`;
    return `[\n${value.map((v) => `${padIn}${pretty(v, depth + 1)}`).join(",\n")}\n${pad}]`;
  }

  if (value && typeof value === "object") {
    const entries = Object.entries(value).filter(([, v]) => v !== undefined);
    if (entries.length === 0) return "{}";
    const body = entries
      .map(([k, v]) => `${padIn}${keyName(k)}: ${pretty(v, depth + 1)},`)
      .join("\n");
    return `{\n${body}\n${pad}}`;
  }

  return fmtPrimitive(value);
}

export function exportSite(site) {
  return `// Edit this file to personalise the whole portfolio.
export const site = ${pretty(site)};
`;
}

export function exportProjects(projects) {
  return `// Exactly one project should have featured: true.
// frameBg matches each screenshot's edge colour so letterboxing is invisible.
// screenshots: extra images ({ src, alt }) shown as thumbnails in the modal.
export const projects = ${pretty(projects)};
`;
}

export function exportSkills(skills) {
  return `// Order = clockwise from the top of the orbit.
export const skills = ${pretty(skills)};
`;
}

export function exportSocials(socials) {
  const entries = socials.map((social) => {
    const { icon, viewBox, d, gradient, ...rest } = social;
    const ordered = {
      id: rest.id,
      label: rest.label,
      url: rest.url,
      color: rest.color,
    };
    if (gradient) ordered.gradient = gradient;
    ordered.sideColor = rest.sideColor;
    ordered.duration = rest.duration;
    ordered.startAngle = rest.startAngle;
    ordered.floatDelay = rest.floatDelay;
    ordered.floatDuration = rest.floatDuration;
    ordered.floatDistance = rest.floatDistance;

    const lines = [];
    for (const [key, value] of Object.entries(ordered)) {
      lines.push(`    ${key}: ${pretty(value, 2)},`);
      if (key === "sideColor") lines.push(`    ...socialPaths.${icon ?? rest.id},`);
    }
    return `  {\n${lines.join("\n")}\n  }`;
  });

  return `import { socialPaths } from "./socialPaths";

// Replace each url with your real profile link.
// duration = seconds per full turn (keep >= 14), floatDistance in px.
export const socials = [
${entries.join(",\n")},
];
`;
}
