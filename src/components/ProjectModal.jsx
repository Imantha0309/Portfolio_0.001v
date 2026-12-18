import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function ProjectModal({ project, onClose }) {
  const reduce = useReducedMotion();
  const dialogRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = dialogRef.current.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const fade = reduce ? { duration: 0.01 } : { duration: 0.3 };

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={fade}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <motion.div
          className="modal-img"
          layoutId={reduce ? undefined : `project-img-${project.id}`}
        >
          <img src={project.image} alt={`Screenshot of ${project.title}`} />
        </motion.div>

        <motion.div
          className="modal-body"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ ...fade, delay: reduce ? 0 : 0.15 }}
        >
          <button ref={closeRef} className="modal-close" onClick={onClose} aria-label="Close project details">
            <span aria-hidden="true">✕</span>
          </button>
          <p className="modal-meta">
            {project.category} · {project.year}
          </p>
          <h3 id="modal-title" className="modal-title">
            {project.title}
          </h3>
          <p className="modal-role">{project.role}</p>
          <p className="modal-summary">{project.summary}</p>
          <ul className="tags" aria-label="Tech stack">
            {project.stack.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <div className="modal-actions">
            <a className="btn btn-solid" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
              Live <span aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a className="btn btn-outline" href={project.repoUrl} target="_blank" rel="noopener noreferrer">
              Source
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
