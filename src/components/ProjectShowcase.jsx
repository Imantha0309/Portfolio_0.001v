import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { projects } from "../data/projects.js";
import { srcSetFor } from "../lib/img.js";
import { fanLayout, isCarousel, yOffset } from "../lib/fan.js";
import useTilt from "../hooks/useTilt.js";
import BrowserFrame from "./BrowserFrame.jsx";
import ProjectModal from "./ProjectModal.jsx";

const DEFAULT_TITLE = "new project";

function Tilt({ className, children }) {
  const ref = useTilt(6);
  return (
    <span ref={ref} className={className}>
      {children}
    </span>
  );
}

// Width of the strip container, debounced so a resize only re-lays out once.
function useStripWidth(ref, delay = 120) {
  const [width, setWidth] = useState(() =>
    typeof window === "undefined" ? 1200 : document.documentElement.clientWidth
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const apply = () => setWidth(el.getBoundingClientRect().width);
    apply();

    let timer = 0;
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(apply, delay);
    };

    const observer = new ResizeObserver(schedule);
    observer.observe(el);
    window.addEventListener("resize", schedule);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [ref, delay]);

  return width;
}

// Card screenshot with a clean fallback for empty or broken image paths.
function ProjectThumb({ project }) {
  const [failed, setFailed] = useState(false);

  if (!project.image || failed) {
    return (
      <span className="shot-placeholder" aria-hidden="true">
        {project.title}
      </span>
    );
  }

  return (
    <img
      src={project.image}
      srcSet={srcSetFor(project.image)}
      sizes="(max-width: 899px) 78vw, 560px"
      alt={project.title}
      width="1600"
      height="1000"
      loading="lazy"
      draggable="false"
      onError={() => setFailed(true)}
    />
  );
}

const isPlaceholder = (project) =>
  (project.title ?? "").trim().toLowerCase() === DEFAULT_TITLE;

export default function ProjectShowcase() {
  const reduce = useReducedMotion();
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const width = useStripWidth(stageRef);
  const carousel = isCarousel(width);
  const inView = useInView(sectionRef, { amount: 0.4 });

  const [expanded, setExpanded] = useState(false);
  const [hoveredId, setHoveredId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const lastFocus = useRef(null);

  // Untouched "New project" entries are editor placeholders, not content.
  const hidden = projects.filter(isPlaceholder);
  const visible = hidden.length ? projects.filter((p) => !isPlaceholder(p)) : projects;
  const hiddenLabel = hidden.map((p) => `${p.id} ("${p.title}")`).join(", ");

  useEffect(() => {
    if (hiddenLabel) console.info(`[projects] Hidden placeholder entries: ${hiddenLabel}`);
  }, [hiddenLabel]);

  // Put the featured project in the middle of the fan.
  const ordered = useMemo(() => {
    const featured = visible.find((p) => p.featured) ?? visible[0];
    if (!featured) return [];
    const rest = visible.filter((p) => p !== featured);
    const mid = Math.floor(visible.length / 2);
    return [...rest.slice(0, mid), featured, ...rest.slice(mid)];
  }, [visible]);

  const layout = useMemo(
    () => (carousel ? null : fanLayout(width, ordered.length)),
    [carousel, width, ordered.length]
  );

  // Replay the fan entrance whenever the section scrolls into view.
  useEffect(() => {
    if (carousel || reduce) {
      setExpanded(true);
      return;
    }
    if (!inView) {
      setExpanded(false);
      return;
    }
    const timer = setTimeout(() => setExpanded(true), 900);
    return () => clearTimeout(timer);
  }, [inView, reduce, carousel]);

  // Track the centred card in the carousel for the dots.
  useEffect(() => {
    if (!carousel) return;
    const stage = stageRef.current;
    if (!stage) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const items = stage.querySelectorAll(".project-item");
      if (!items.length) return;
      const centre = stage.scrollLeft + stage.clientWidth / 2;
      let best = 0;
      let bestDistance = Infinity;
      items.forEach((item, i) => {
        const distance = Math.abs(item.offsetLeft + item.offsetWidth / 2 - centre);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = i;
        }
      });
      setActiveIndex(best);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    stage.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener("scroll", onScroll);
    };
  }, [carousel, ordered.length]);

  const open = (project, el) => {
    lastFocus.current = el;
    setSelected(project);
  };
  const close = () => {
    setSelected(null);
    requestAnimationFrame(() => lastFocus.current?.focus());
  };

  const goTo = (index) => {
    const stage = stageRef.current;
    const item = stage?.querySelectorAll(".project-item")[index];
    if (!stage || !item) return;
    stage.scrollTo({
      left: item.offsetLeft + item.offsetWidth / 2 - stage.clientWidth / 2,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const renderCaption = (p, i) => (
    <span className="project-caption">
      <span className="project-index">{String(i + 1).padStart(2, "0")}</span>
      <span className="project-title">{p.title}</span>
      <span className="project-cat">{p.category}</span>
    </span>
  );

  const renderCard = (p, i) => {
    const frame = (
      <BrowserFrame tone={p.frameBg} variant="card">
        <ProjectThumb project={p} />
      </BrowserFrame>
    );

    if (carousel) {
      return (
        <li key={p.id} className="project-item">
          <motion.button
            type="button"
            className="project-card"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : i * 0.05 }}
            onClick={(e) => open(p, e.currentTarget)}
            aria-label={`${p.title}, ${p.category}. Open project details`}
          >
            <motion.span
              className="project-img"
              layoutId={reduce ? undefined : `project-img-${p.id}`}
            >
              <span className="shot-tilt">{frame}</span>
            </motion.span>
            {renderCaption(p, i)}
          </motion.button>
        </li>
      );
    }

    const pos = i - layout.mid;
    const distance = Math.abs(pos);
    const isFeatured = pos === 0;
    const isHovered = hoveredId === p.id;
    const drop = yOffset(distance, ordered.length);

    const hiddenState = { x: 0, y: 0, rotate: 0, scale: 0.92, opacity: isFeatured ? 1 : 0 };
    const shownState = {
      x: pos * layout.step,
      y: drop,
      rotate: pos * layout.rotation,
      scale: isFeatured ? 1 : 0.96,
      opacity: 1,
    };

    const canFloat = !reduce && !expanded && isFeatured;
    let animateTo = expanded ? shownState : hiddenState;
    let transition;
    if (reduce) {
      transition = { duration: 0 };
    } else if (expanded) {
      transition = { type: "spring", stiffness: 90, damping: 18, delay: distance * 0.08 };
    } else {
      transition = { duration: 0.45, ease: "easeInOut" };
    }
    if (canFloat) {
      animateTo = { ...hiddenState, y: [0, -12, 0] };
      transition = { y: { duration: 4, repeat: Infinity, ease: "easeInOut" } };
    }

    const lift =
      expanded && !reduce
        ? {
            y: drop - 24,
            scale: 1.08,
            rotate: 0,
            transition: { type: "spring", stiffness: 260, damping: 24 },
          }
        : undefined;

    return (
      <li key={p.id} className="project-item">
        <motion.button
          type="button"
          className="project-card"
          style={{
            width: layout.cardWidth,
            marginLeft: -layout.cardWidth / 2,
            zIndex: isHovered ? 50 : 10 - distance,
          }}
          initial={reduce ? false : hiddenState}
          animate={animateTo}
          transition={transition}
          whileHover={lift}
          onHoverStart={() => setHoveredId(p.id)}
          onHoverEnd={() => setHoveredId(null)}
          onFocus={() => {
            setHoveredId(p.id);
            if (!expanded) setExpanded(true);
          }}
          onBlur={() => setHoveredId(null)}
          onClick={(e) => open(p, e.currentTarget)}
          aria-label={`${p.title}, ${p.category}. Open project details`}
        >
          <motion.span
            className="project-img"
            layoutId={reduce ? undefined : `project-img-${p.id}`}
          >
            <Tilt className="shot-tilt">{frame}</Tilt>
          </motion.span>
          {renderCaption(p, i)}
        </motion.button>
      </li>
    );
  };

  return (
    <section id="projects" className="projects" ref={sectionRef} aria-labelledby="projects-title">
      <div className="projects-head">
        <p className="kicker">
          <span className="kicker-line" /> SELECTED WORK
        </p>
        <h2 id="projects-title" className="section-title">
          Projects I&apos;m proud of
        </h2>
        <p className="section-lede">
          A small selection of things I&apos;ve designed and built. Click a card to see the details.
        </p>
      </div>

      <div
        ref={stageRef}
        className={`project-stage ${carousel ? "is-carousel" : "is-fan"}`}
        style={carousel ? undefined : { height: layout.stageHeight }}
      >
        <ul className={`project-list ${carousel ? "is-row" : "is-fan"}`}>
          {ordered.map(renderCard)}
        </ul>
      </div>

      {carousel && ordered.length > 1 && (
        <div className="project-dots" role="group" aria-label="Choose a project">
          {ordered.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className={`project-dot${i === activeIndex ? " is-active" : ""}`}
              aria-label={`Show project ${i + 1}: ${p.title}`}
              aria-current={i === activeIndex ? "true" : undefined}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      )}

      <AnimatePresence>
        {selected && <ProjectModal key={selected.id} project={selected} onClose={close} />}
      </AnimatePresence>
    </section>
  );
}
