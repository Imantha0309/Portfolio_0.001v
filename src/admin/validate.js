// Validates an imported draft before it is allowed to replace the current one.
// Returns a list of human-readable problems; an empty list means it is valid.
export function validateDraft(data) {
  const errors = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return ["The file must contain a JSON object with site, projects, socials and skills."];
  }

  const { site, projects, socials, skills } = data;

  if (!site || typeof site !== "object" || Array.isArray(site)) {
    errors.push("site must be an object.");
  } else {
    if (typeof site.name !== "string" || !site.name.trim()) {
      errors.push("site.name must be a non-empty string.");
    }
    if (typeof site.email !== "string") {
      errors.push("site.email must be a string.");
    }
  }

  if (!Array.isArray(projects)) {
    errors.push("projects must be an array.");
  } else {
    projects.forEach((p, i) => {
      if (!p || typeof p !== "object" || Array.isArray(p)) {
        errors.push(`projects[${i}] must be an object.`);
        return;
      }
      ["id", "title", "category", "summary", "image"].forEach((key) => {
        if (typeof p[key] !== "string" || !p[key].trim()) {
          errors.push(`projects[${i}].${key} must be a non-empty string.`);
        }
      });
      if (!Array.isArray(p.stack) || p.stack.some((t) => typeof t !== "string")) {
        errors.push(`projects[${i}].stack must be an array of strings.`);
      }
      if (p.screenshots !== undefined) {
        if (
          !Array.isArray(p.screenshots) ||
          p.screenshots.some((s) => !s || typeof s !== "object" || typeof s.src !== "string")
        ) {
          errors.push(`projects[${i}].screenshots must be an array of { src, alt } objects.`);
        }
      }
    });

    const featured = projects.filter((p) => p && p.featured).length;
    if (featured > 1) errors.push(`${featured} projects are marked featured; exactly one can be.`);
    if (projects.length > 0 && featured === 0) {
      errors.push("No project is marked featured; exactly one should be.");
    }
  }

  if (!Array.isArray(socials)) {
    errors.push("socials must be an array.");
  } else {
    socials.forEach((s, i) => {
      if (!s || typeof s !== "object" || Array.isArray(s)) {
        errors.push(`socials[${i}] must be an object.`);
      }
    });
  }

  if (!Array.isArray(skills)) {
    errors.push("skills must be an array.");
  } else {
    skills.forEach((s, i) => {
      if (!s || typeof s !== "object" || typeof s.label !== "string") {
        errors.push(`skills[${i}] must be an object with a string label.`);
      }
    });
  }

  return errors;
}
