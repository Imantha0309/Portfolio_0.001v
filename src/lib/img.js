// Responsive variants sit next to each screenshot in /public/projects:
// <name>-480.jpg, <name>-960.jpg and <name>-1440.jpg.
const WIDTHS = [480, 960, 1440];

export function srcSetFor(src) {
  if (!src || src.endsWith(".svg")) return undefined;
  const base = src.replace(/\.\w+$/, "");
  return WIDTHS.map((w) => `${base}-${w}.jpg ${w}w`).join(", ");
}
